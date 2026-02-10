import express from "express";

import {
  verifyPAN,
  digilockerLogin,
  digilockerCallback
} from "../controllers/kycController.js";

const router = express.Router();

router.post("/pan-verify", verifyPAN);
// Step 1: Redirect to DigiLocker
router.get("/digilocker/login", digilockerLogin);

// Step 2: DigiLocker callback
router.get("/digilocker/callback", digilockerCallback);

export default router;

//http://localhost:8089/api/kyc/digilocker/login
//http://localhost:8089/api/kyc/digilocker/callback
