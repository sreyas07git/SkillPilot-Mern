const multer = require("multer");
const path = require("path");

// ✅ Set up storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // folder where files are stored
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `${Date.now()}-${file.fieldname}${path.extname(file.originalname)}`
    );
  },
});

// ✅ File filter for PDFs/videos only
const fileFilter = (req, file, cb) => {
  const allowed = ["application/pdf", "video/mp4", "video/mpeg", "video/quicktime"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF and video files are allowed"), false);
  }
};

// ✅ Create the upload instance
const upload = multer({ storage, fileFilter });

module.exports = upload;
