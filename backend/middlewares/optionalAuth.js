import jwt from "jsonwebtoken";

const optionalAuth = (req, res, next) => {
    const token = req.cookies?.token;
    if (!token) {
        return res.status(200).json(null);
    }

    try {
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decodedToken.id;
        return next();
    } catch {
        return res.status(200).json(null);
    }
};

export default optionalAuth;
