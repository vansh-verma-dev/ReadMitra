
import User from "../module/User.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";


//create user
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Please fill all fields" });
        };

        const hassedPassword = await bcrypt.hash(password, 10);

        const exitestEmail = await User.findOne({ email });
        if (exitestEmail) {
            return res.status(400).json({ message: "Email already exists" });
        }
        const newUser =  await User.create({
            name,
            email: email,
            password: hassedPassword
        });



        res.status(201).json({
             message: "User registered successfully", 
             token: generateToken(newUser._id), 
             user:  {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
             } });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};


//Login user

const LoginUser = async (req, res) => {
    try{
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Please fill all fields" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        res.status(200).json({
            message: "User logged in successfully",
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    }catch (error) {
        res.status(500).json({ message: "Server error" , error: error.message})
    }
}

//Get Single USER 

const GetSingleUser = async (req, res) => {
    try{
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({
            message: "User fetched successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    }catch(error) {
        res.status(500).json({ message: "Server error" , error: error.message})
    }
};

//Delete User
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error" , error: error.message})
    }
};

// GEt Profile 

const Profile = async (req , res)=>{
    try {
        const userId = req.user.id;

        const user = await  User.findById(userId).select("-password");
          if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({success: true , message : "User Profile Fetched" , data : user})
    } catch (error) {
        res.status(500).json({ message: "Server error" , error: error.message})
    }
}

export { registerUser, LoginUser, GetSingleUser, deleteUser , Profile };