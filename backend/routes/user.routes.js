import express from 'express';
import { getCurrentUser } from '../controllers/user.controller.js';
import optionalAuth from '../middlewares/optionalAuth.js';

const userRouter = express.Router();

userRouter.get('/current', optionalAuth, getCurrentUser)

export default userRouter;
