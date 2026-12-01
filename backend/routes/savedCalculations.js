const express = require('express');
const router = express.Router();
const SavedCalculation = require('../models/SavedCalculation');
const { getClerkUser } = require('../clerkAuth');

// Get history for a specific calculator
router.get('/:calculatorId', getClerkUser, async (req, res) => {
    try {
        const { calculatorId } = req.params;
        const history = await SavedCalculation.find({
            userId: req.user.id,
            calculatorId: calculatorId
        })
            .sort({ timestamp: -1 })
            .limit(50); // Limit to 50 most recent per calculator

        return res.json({ success: true, history });
    } catch (error) {
        console.error('Error fetching calculation history:', error);
        return res.status(500).json({ success: false, error: 'Unable to fetch history.' });
    }
});

// Save a new calculation
router.post('/', getClerkUser, async (req, res) => {
    try {
        const { calculatorId, inputs, result, solveFor } = req.body;

        if (!calculatorId || !inputs || !result || !solveFor) {
            return res.status(400).json({ success: false, error: 'Missing required fields.' });
        }

        // Optional: Limit total saved calculations per user/calculator to prevent spam
        const count = await SavedCalculation.countDocuments({
            userId: req.user.id,
            calculatorId
        });

        if (count >= 50) {
            // Delete oldest if limit reached
            const oldest = await SavedCalculation.findOne({
                userId: req.user.id,
                calculatorId
            }).sort({ timestamp: 1 });

            if (oldest) {
                await SavedCalculation.deleteOne({ _id: oldest._id });
            }
        }

        const savedCalc = await SavedCalculation.create({
            userId: req.user.id,
            calculatorId,
            inputs,
            result,
            solveFor,
            timestamp: new Date()
        });

        return res.json({ success: true, calculation: savedCalc });
    } catch (error) {
        console.error('Error saving calculation:', error);
        return res.status(500).json({ success: false, error: 'Unable to save calculation.' });
    }
});

// Delete a specific calculation
router.delete('/:id', getClerkUser, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await SavedCalculation.deleteOne({
            _id: id,
            userId: req.user.id
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ success: false, error: 'Calculation not found.' });
        }

        return res.json({ success: true });
    } catch (error) {
        console.error('Error deleting calculation:', error);
        return res.status(500).json({ success: false, error: 'Unable to delete calculation.' });
    }
});

// Clear all history for a specific calculator
router.delete('/all/:calculatorId', getClerkUser, async (req, res) => {
    try {
        const { calculatorId } = req.params;
        await SavedCalculation.deleteMany({
            userId: req.user.id,
            calculatorId
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('Error clearing history:', error);
        return res.status(500).json({ success: false, error: 'Unable to clear history.' });
    }
});

module.exports = router;
