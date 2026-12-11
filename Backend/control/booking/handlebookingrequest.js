import Booking from "../../model/booking/Booking.js";

export const getReceivedRequests = async (req, res) => {
  try {
    console.log("bookings api called");

    const teacherId = req.params.teacherId;
    const bookings = await Booking.find({ teacherId }).sort({ createdAt: -1 });
    console.log("Fetched bookings:", bookings);
    res.status(200).json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Error fetching requests", error: err.message });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;
    const userId = String(req.user.id);

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // The teacher accepts or declines; the student can withdraw a pending request.
    const isTeacher = String(booking.teacherId) === userId;
    const isStudent = String(booking.studentId) === userId;
    const allowed =
      (isTeacher && ["accepted", "rejected"].includes(status)) ||
      (isStudent && status === "cancelled" && booking.status === "pending");

    if (!allowed) {
      return res.status(403).json({ message: "You can't change this request." });
    }

    booking.status = status;
    await booking.save();

    res.status(200).json(booking);
  } catch (err) {
    res.status(500).json({ message: "Error updating status", error: err.message });
  }
};
