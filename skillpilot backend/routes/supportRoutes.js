const express = require('express');
const router = express.Router();

const SupportTicket = require('../models/SupportTicket');

router.post("/report", async (req, res) => {

    try {

        const { user, messages, page } = req.body;

        const ticket = new SupportTicket({
            user,
            messages,
            page
        });

        await ticket.save();

        res.json({
            success: true,
            message: "Support ticket created successfully"
        });
    }
    catch (err) {

        res.status(500).json({
            error: "Failed to create support ticket"
        });
    }

});

module.exports = router;