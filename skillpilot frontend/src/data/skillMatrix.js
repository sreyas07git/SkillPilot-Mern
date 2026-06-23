const skillMatrix = {
  "Frontend Developer": {
    required: ["HTML", "CSS", "JavaScript", "React", "Git"],
    roadmap: {
      HTML: "Master semantic HTML (1 week)",
      CSS: "Flexbox, Grid, Responsive Design (2 weeks)",
      JavaScript: "ES6+, DOM, Async JS (3 weeks)",
      React: "Hooks, Router, Projects (3 weeks)",
      Git: "Branching & GitHub workflow (5 days)",
    },
  },

  "Backend Developer": {
    required: ["Node.js", "Express", "MongoDB", "API Design", "Git"],
    roadmap: {
      "Node.js": "Event loop, modules (2 weeks)",
      Express: "REST APIs, Middleware (2 weeks)",
      MongoDB: "Schema, Aggregation (1 week)",
      "API Design": "REST standards (5 days)",
      Git: "Collaboration workflow (5 days)",
    },
  },

  "Full Stack Developer": {
    required: [
      "HTML",
      "CSS",
      "JavaScript",
      "React",
      "Node.js",
      "MongoDB",
      "Git",
    ],
    roadmap: {
      HTML: "Web fundamentals (1 week)",
      CSS: "Layouts & animations (2 weeks)",
      JavaScript: "Advanced JS (3 weeks)",
      React: "Production apps (3 weeks)",
      "Node.js": "Backend systems (2 weeks)",
      MongoDB: "Database design (1 week)",
      Git: "Project workflow (5 days)",
    },
  },

  "Data Analyst": {
    required: ["Excel", "SQL", "Python", "Power BI", "Statistics"],
    roadmap: {
      Excel: "Advanced formulas (1 week)",
      SQL: "Joins & Queries (2 weeks)",
      Python: "Pandas, Numpy (3 weeks)",
      "Power BI": "Dashboards (1 week)",
      Statistics: "Data interpretation (1 week)",
    },
  },

  "AI / ML Engineer": {
    required: ["Python", "Maths", "Machine Learning", "Deep Learning", "TensorFlow"],
    roadmap: {
      Python: "Advanced Python (2 weeks)",
      Maths: "Linear Algebra & Stats (3 weeks)",
      "Machine Learning": "Scikit-learn (3 weeks)",
      "Deep Learning": "Neural Networks (3 weeks)",
      TensorFlow: "Model deployment (2 weeks)",
    },
  },

  "Cyber Security Analyst": {
    required: ["Networking", "Linux", "Ethical Hacking", "Cryptography", "SIEM"],
    roadmap: {
      Networking: "TCP/IP, Firewalls (2 weeks)",
      Linux: "Command line mastery (1 week)",
      "Ethical Hacking": "Pen testing (3 weeks)",
      Cryptography: "Security concepts (1 week)",
      SIEM: "Monitoring tools (1 week)",
    },
  },

  "Mobile App Developer": {
    required: ["Flutter", "Dart", "Firebase", "UI Design", "Git"],
    roadmap: {
      Flutter: "UI widgets (2 weeks)",
      Dart: "Language mastery (1 week)",
      Firebase: "Auth & DB (1 week)",
      "UI Design": "UX principles (1 week)",
      Git: "Version control (5 days)",
    },
  },
};

export default skillMatrix;