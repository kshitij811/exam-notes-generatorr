import jwt from "jsonwebtoken"

const authenticate = (optional = false) => (req, res, next) => {
    const token = req.cookies?.token
    if (!token) {
        if (optional) {
            req.userId = null
            return next()
        }
        return res.status(401).json({ message: "Authentication required" })
    }

    if (!process.env.JWT_SECRET) {
        console.error("Authentication failed: JWT_SECRET is not configured")
        return res.status(500).json({ message: "Authentication is not configured" })
    }

    try {
        const verifiedToken = jwt.verify(token, process.env.JWT_SECRET)
        req.userId = verifiedToken.userId
        return next()
    } catch (error) {
        if (["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"].includes(error.name)) {
            if (optional) {
                req.userId = null
                return next()
            }
            return res.status(401).json({ message: "Invalid or expired token" })
        }

        console.error("Authentication failed:", error)
        return res.status(500).json({ message: "Authentication failed" })
    }
}

const isAuth = authenticate()
export const optionalAuth = authenticate(true)

export default isAuth