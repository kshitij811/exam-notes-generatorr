const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"
const GEMINI_MODELS = ["gemini-3.8-flash", "gemini-flash-latest"]
const TRANSIENT_STATUSES = new Set([429, 503])

const createGeminiError = (message, statusCode) =>
    Object.assign(new Error(message), { statusCode })

export const generateGeminiResponse = async (prompt) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim()
    if (!apiKey) {
        throw createGeminiError(
            "GEMINI_API_KEY is not configured in server/.env.",
            503
        )
    }

    let data
    let lastTransientError
    const timeoutSignal = AbortSignal.timeout(180_000)
    for (const [modelIndex, model] of GEMINI_MODELS.entries()) {
        const attempts = modelIndex === 0 ? 2 : 1
        for (let attempt = 0; attempt < attempts; attempt += 1) {
            let response
            try {
                response = await fetch(`${GEMINI_URL}?key=${encodeURIComponent(apiKey)}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    signal: timeoutSignal,
                    body: JSON.stringify({
                        model,
                        input: prompt,
                        store: false
                    })
                })
            } catch (error) {
                console.error("Gemini request failed:", error.message)
                if (timeoutSignal.aborted) {
                    throw createGeminiError(
                        "Gemini took too long to generate notes. Please try again.",
                        504
                    )
                }
                throw createGeminiError("Could not connect to the Gemini API.", 502)
            }

            try {
                data = await response.json()
            } catch (error) {
                console.error("Gemini returned an invalid response:", error.message)
                throw createGeminiError("Gemini returned an invalid response.", 502)
            }

            if (response.ok) {
                lastTransientError = null
                break
            }

            const message = data.error?.message || "Gemini rejected the request."
            if (!TRANSIENT_STATUSES.has(response.status)) {
                console.error(`Gemini API error (${response.status}):`, message)
                throw createGeminiError(`Gemini API error (${response.status}): ${message}`, response.status)
            }

            lastTransientError = createGeminiError(
                `Gemini API error (${response.status}): ${message}`,
                response.status
            )
            console.warn(`Gemini model ${model} is temporarily unavailable (HTTP ${response.status}).`)

            if (modelIndex === 0 && attempt === 0) {
                await new Promise((resolve) => setTimeout(resolve, 1000))
            }
        }

        if (data && !lastTransientError) break
        if (modelIndex < GEMINI_MODELS.length - 1) {
            console.warn(`Retrying note generation with ${GEMINI_MODELS[modelIndex + 1]}.`)
        }
    }

    if (lastTransientError && data?.error) {
        throw lastTransientError
    }

    const text = data.steps
        ?.filter((step) => step.type === "model_output")
        .flatMap((step) => step.content ?? [])
        .filter((item) => item.type === "text")
        .map((item) => item.text)
        .join("") || data.output_text
    if (!text) {
        throw createGeminiError("Gemini returned no generated text.", 502)
    }

    const cleanText = text
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim()

    try {
        return JSON.parse(cleanText)
    } catch (error) {
        console.error("Gemini returned invalid JSON:", error.message)
        throw createGeminiError("Gemini returned notes in an invalid format. Please try again.", 502)
    }
}
