const ADDRESS =
  /https?:|www\.|@|\b[a-z0-9-]{2,}\.(?:com|net|org|info|io|co|me|app|shop|link|eu|no|se|dk|de|es|pl|ua|uk)\b/i;

/** True for links, bare domains such as "pay.example.com" and email addresses. */
export const hasLink = (text) => ADDRESS.test(text);
