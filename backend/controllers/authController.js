const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");

const User = require("../models/user");

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);

exports.googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;
    const username =
      typeof req.body.username === "string"
        ? req.body.username.trim()
        : "";

    if (!credential) {
      return res.status(400).json({
        message: "Google credential is required",
      });
    }

    if (username.length > 40) {
      return res.status(400).json({
        message: "Preferred name must be 40 characters or fewer",
      });
    }

    // Verify the ID token received from Google.
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    const {
      sub: googleId,
      name,
      email,
      picture,
      email_verified,
    } = payload;

    if (!email || !email_verified) {
      return res.status(401).json({
        message: "Google email could not be verified",
      });
    }

    let user = await User.findOne({ googleId });

    if (!user) {
      user = await User.findOne({ email });

      if (user) {
        // Link the Google account to the existing user.
        user.googleId = googleId;
        user.name = name;
        user.picture = picture || "";
      } else {
        user = new User({
          googleId,
          name,
          email,
          picture: picture || "",
        });
      }
    }

    // An empty preferred name deliberately falls back to Google's profile name.
    user.username = username;
    await user.save();

    const token = jwt.sign(
      {
        userId: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "30d",
      }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite:
        process.env.NODE_ENV === "production"
          ? "none"
          : "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({
      message: "Google login successful",
      user: {
        id: user._id,
        name: user.username || user.name,
        username: user.username || "",
        email: user.email,
        picture: user.picture,
      },
    });
  } catch (error) {
    console.error("Google login error:", error);

    res.status(401).json({
      message: "Google authentication failed",
    });
  }
};

exports.logout = (req, res) => {
  res.clearCookie("token");

  res.json({
    message: "Logged out successfully",
  });
};

exports.getMe = async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.username || req.user.name,
      username: req.user.username || "",
      email: req.user.email,
      picture: req.user.picture,
    },
  });
};
