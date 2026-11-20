# Approved design context (from chat)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions:
1. userId source: "From login response". login() keeps (username, password) and returns the server's userId. The user explicitly chose this over adding a caller-supplied userId parameter.
2. Tracking destination: "Small client-side tracker module". trackLogin(userId) in its own file builds {userId, timestamp}, logs to the console for now, and is swappable for a real endpoint later.
3. Design presented in chat (login returns userId with stub value; tracker.js with injectable sink; script tag before app.js; node --test tests for tracker; manual check of app.js) was approved: "looks good, go ahead".
