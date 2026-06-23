const mongoose = require('mongoose');

const SupportTicketSchema = new mongoose.Schema({
    user: {
        type: String,
    },

    messages: {
        type: String,
        required: true
    },

    page: {
        type: String,
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('SupportTicket', SupportTicketSchema);