import express from 'express';
import {deleteUser, GetSingleUser, LoginUser, Profile, registerUser} from '../controller/authController.js';
import verifyToken from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', LoginUser);
router.get('/user/:id', verifyToken, GetSingleUser);
router.get('/profile', verifyToken, Profile);
router.delete('/user/:id', verifyToken, deleteUser);

export default router;