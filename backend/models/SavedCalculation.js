const mongoose = require('mongoose');

const SavedCalculationSchema = new mongoose.Schema({
    userId: {
        type: String, // Clerk User ID
        required: true,
        index: true
    },
    calculatorId: {
        type: String, // e.g., 'compound-interest', 'roi'
        required: true,
        index: true
    },
    name: {
        type: String,
        trim: true
    },
    inputs: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        required: true
    },
    result: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    solveFor: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for efficiently fetching a user's history for a specific calculator
SavedCalculationSchema.index({ userId: 1, calculatorId: 1, timestamp: -1 });

module.exports = mongoose.model('SavedCalculation', SavedCalculationSchema);
