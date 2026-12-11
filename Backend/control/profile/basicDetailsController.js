import User from "../../model/user/user.js";

// The profile fields a member can edit about themselves.
const EDITABLE = ["contact", "address", "city", "state"];
const MAX_LENGTH = { contact: 20, address: 200, city: 80, state: 80 };
const PHONE = /^[+()\d\s-]{6,20}$/;

// Only what the member's own profile page needs. Never the password hash or Google tokens.
const OWN_FIELDS = "name email contact address city state createdAt googleTokens.picture";

const ownDetails = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  contact: user.contact || "",
  address: user.address || "",
  city: user.city || "",
  state: user.state || "",
  createdAt: user.createdAt,
  picture: user.googleTokens?.picture || null,
});

// GET /getupdateddetails/:id: your own contact details. Other members' ids are refused.
export const getupdateddetails = async (req, res) => {
  try {
    if (String(req.params.id) !== String(req.user?.id)) {
      return res.status(403).json({ message: "You can only view your own details." });
    }
    const user = await User.findById(req.user.id).select(OWN_FIELDS);
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }
    res.json(ownDetails(user));
  } catch (error) {
    console.error("Error fetching user details:", error);
    res.status(500).json({ message: "Server error while fetching details" });
  }
};

// PUT /updatedetails: updates the signed-in member's own details. Any `userId` in the
// body is ignored; the account comes from the token. Sending "" clears a field;
// leaving a field out keeps it.
export const updatedetails = async (req, res) => {
  try {
    const updates = {};
    for (const field of EDITABLE) {
      const value = req.body?.[field];
      if (value === undefined) continue;
      if (typeof value !== "string") {
        return res.status(400).json({ message: `${field} must be text.` });
      }
      const trimmed = value.trim();
      if (trimmed.length > MAX_LENGTH[field]) {
        return res.status(400).json({ message: `${field} can be at most ${MAX_LENGTH[field]} characters.` });
      }
      if (field === "contact" && trimmed && !PHONE.test(trimmed)) {
        return res.status(400).json({ message: "Phone numbers can use digits, spaces, +, - and brackets only." });
      }
      updates[field] = trimmed;
    }

    const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true, runValidators: true }).select(
      OWN_FIELDS,
    );
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }
    res.json(ownDetails(user));
  } catch (error) {
    console.error("Error updating user details:", error);
    res.status(500).json({ message: "Server error while updating details" });
  }
};
