import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import API from "../Api/Api";

export default function GoogleAuth({ onLogin }) {
  const clientId = "653120703672-o289i7m3rpbiocq70bog3s6ksmjfc337.apps.googleusercontent.com";

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <GoogleLogin
        onSuccess={async (credentialResponse) => {
          const accessToken = credentialResponse.access_token || credentialResponse.credential;
          if (!accessToken) return alert("No Google access token");
          try {
            const { data } = await API.post("/auth/google-login", { accessToken });
            onLogin(data.token);
          } catch (err) {
            alert("Google login failed.");
            console.error(err);
          }
        }}
        onError={() => alert("Google Authentication Error")}
        width="300"
      />
    </GoogleOAuthProvider>
  );
}

