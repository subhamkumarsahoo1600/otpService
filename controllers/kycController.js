import axios from "axios";
import { generatePKCE } from "../utils/pkce.js";

export const verifyPAN = async (pan, dob) => {
  const response = await axios.post(
    "https://api.karza.in/v3/pan-profile",
    {
      pan,
      dob // yyyy-mm-dd
    },
    {
      headers: {
        "x-karza-key": process.env.KARZA_API_KEY,
        "Content-Type": "application/json"
      }
    }
  );

  return response.data;
};



// export const digilockerLogin = (req, res) => {
//   const { verifier, challenge } = generatePKCE();

//   req.session.pkceVerifier = verifier;

//   const redirectUrl =
//     process.env.DIGILOCKER_AUTH_URL +
//     "?" +
//     new URLSearchParams({
//       response_type: "code",
//       client_id: process.env.DIGILOCKER_CLIENT_ID,
//       redirect_uri: process.env.DIGILOCKER_REDIRECT_URI,
//       state: "xyz123",
//       code_challenge: challenge,
//       code_challenge_method: "S256"
//     });

//   res.redirect(redirectUrl);
// };

export const digilockerLogin = (req, res) => {
  const { verifier, challenge } = generatePKCE();
  req.session.pkceVerifier = verifier;

  const redirectUrl =
    process.env.DIGILOCKER_AUTH_URL +
    "?" +
    new URLSearchParams({
      response_type: "code",
      client_id: process.env.DIGILOCKER_CLIENT_ID,
      redirect_uri: process.env.WEB_REDIRECT_URI,
      state: "xyz123",
      code_challenge: challenge,
      code_challenge_method: "S256"
    });

  console.log("DigiLocker Redirect:", redirectUrl); // 👈 add this

  res.redirect(redirectUrl);
};

export const digilockerCallback = async (req, res) => {
  try {
    const { code } = req.query;
    const verifier = req.session.pkceVerifier;

    if (!verifier) {
      return res.status(400).json({ error: "PKCE verifier missing" });
    }

    const tokenRes = await axios.post(
      process.env.DIGILOCKER_TOKEN_URL,
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: process.env.DIGILOCKER_CLIENT_ID,
        client_secret: process.env.DIGILOCKER_CLIENT_SECRET,
        redirect_uri: process.env.WEB_REDIRECT_URI,
        code_verifier: verifier
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const accessToken = tokenRes.data.access_token;

    const profileRes = await axios.get(
      process.env.DIGILOCKER_BASE_URL + "/user/profile",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    res.json({
      success: true,
      digilocker: profileRes.data
    });

  } catch (err) {
    console.error("DigiLocker Error:", err.response?.data || err.message);
    res.status(500).json({ error: "DigiLocker failed" });
  }
};

