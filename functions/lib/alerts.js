"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createIrrigationAlert = void 0;
const firebase_functions_1 = require("firebase-functions");
const firestore_1 = require("firebase-admin/firestore");
/**
 * A simple HTTP-triggered function to create a sample irrigation alert.
 */
exports.createIrrigationAlert = firebase_functions_1.https.onRequest(async (request, response) => {
    try {
        const firestore = (0, firestore_1.getFirestore)();
        const alert = {
            title: 'Low Moisture Detected',
            farmId: 'farm-123', // Using a placeholder ID for now
            message: 'Soil moisture in Sector 4 has dropped below the 25% threshold. Consider starting an irrigation cycle.',
            timestamp: new Date(),
            severity: 'High',
            type: 'irrigation',
        };
        // Add the new alert to the 'alerts' collection
        const writeResult = await firestore.collection('alerts').add(alert);
        response.json({ result: `Alert with ID: ${writeResult.id} added.` });
    }
    catch (error) {
        console.error("Error creating irrigation alert:", error);
        response.status(500).send('Internal Server Error');
    }
});
//# sourceMappingURL=alerts.js.map