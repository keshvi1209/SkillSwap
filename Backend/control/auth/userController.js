import User from "../../model/user/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export const signup = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Accounts created through Google have no password to compare against.
    if (!user.password) {
      return res.status(400).json({ message: "This account uses Google sign-in. Continue with Google instead." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id, name: user.name, email: user.email }, process.env.JWT_SECRET);

    // Same onboarding flags as Google sign-in, so both paths route new users the same way.
    const isCanTeachEmpty = user.canTeachPreferences.length === 0;
    const isToLearnEmpty = user.toLearnPreferences.length === 0;

    res.status(200).json({
      message: "Login successful",
      token,
      profileIncomplete: isCanTeachEmpty || isToLearnEmpty,
      missing: {
        canTeachPreferences: isCanTeachEmpty,
        toLearnPreferences: isToLearnEmpty,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};


