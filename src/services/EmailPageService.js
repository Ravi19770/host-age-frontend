import api from "../api/axios";

export const createEmailRequest = async ({
  domain,
  username,
  quota = 5,
  purpose = "Business email",
}) => {
  const email = `${username}@${domain}`;

  const response = await api.post("/api/email-pages", {
    domain,
    username,
    email,
    quota,
    purpose,
  });

  return response.data;
};