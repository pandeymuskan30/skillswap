const questionBank = {
  react: [
    {
      question: "What hook is used for state?",
      correct_answer: "useState",
      incorrect_answers: ["useEffect", "useRef", "useMemo"]
    },
    {
      question: "React is developed by?",
      correct_answer: "Facebook",
      incorrect_answers: ["Google", "Microsoft", "Amazon"]
    },
    // ... your existing ones + the ones I added earlier ...

    {
  question: "Which hook is used for side effects?",
  correct_answer: "useEffect",
  incorrect_answers: ["useState", "useRef", "useMemo"]
},
{
  question: "What is JSX?",
  correct_answer: "JavaScript XML",
  incorrect_answers: ["Java Syntax Extension", "JSON XML", "Java Extended Syntax"]
},
{
    question: "What is a React component?",
    correct_answer: "Reusable piece of UI",
    incorrect_answers: [
      "A database table",
      "A CSS file",
      "A server function"
    ]
  },
  ],

  java: [
    {
      question: "Who invented Java Programming?",
      correct_answer: "James Gosling",
      incorrect_answers: ["Dennis Ritchie", "Bjarne Stroustrup", "Guido van Rossum"]
    },
    {
      question: "How many primitive data types are there in Java?",
      correct_answer: "8",
      incorrect_answers: ["6", "7", "9"]
    },
    {
      question: "What is the size of int in Java?",
      correct_answer: "4 bytes",
      incorrect_answers: ["2 bytes", "8 bytes", "platform dependent"]
    },
    {
      question: "Which keyword is used to define a class in Java?",
      correct_answer: "class",
      incorrect_answers: ["Class", "define", "struct"]
    },
    {
      question: "What is the entry point for any Java application?",
      correct_answer: "main method",
      incorrect_answers: ["start method", "run method", "init method"]
    },
    {
      question: "Which of these is NOT a primitive data type in Java?",
      correct_answer: "String",
      incorrect_answers: ["int", "boolean", "char"]
    },
    {
      question: "What does JVM stand for?",
      correct_answer: "Java Virtual Machine",
      incorrect_answers: [
        "Java Visual Machine",
        "Just Virtual Memory",
        "Java Variable Machine"
      ]
    },
    {
      question: "Which access modifier makes a member accessible only within its own class?",
      correct_answer: "private",
      incorrect_answers: ["public", "protected", "default"]
    },
    {
      question: "What is the default value of a local variable in Java?",
      correct_answer: "It must be initialized (no default)",
      incorrect_answers: ["null", "0", "false"]
    },
    {
      question: "Which keyword is used for inheritance in Java?",
      correct_answer: "extends",
      incorrect_answers: ["inherits", "implements", "super"]
    },
    {
      question: "What is the purpose of the 'final' keyword for a variable?",
      correct_answer: "Makes the variable constant (cannot be reassigned)",
      incorrect_answers: [
        "Makes the variable private",
        "Allows method overriding",
        "Prevents inheritance"
      ]
    },
    {
      question: "Which collection is ordered and allows duplicates?",
      correct_answer: "ArrayList",
      incorrect_answers: ["HashSet", "TreeSet", "HashMap"]
    }
  ],

  node: [
    {
      question: "What is Node.js primarily used for?",
      correct_answer: "Building server-side applications",
      incorrect_answers: [
        "Managing databases only",
        "Creating mobile apps",
        "Building user interfaces"
      ]
    },
    {
      question: "Who created Node.js?",
      correct_answer: "Ryan Dahl",
      incorrect_answers: ["Brendan Eich", "Tim Berners-Lee", "Guido van Rossum"]
    },
    {
      question: "What is the event loop in Node.js?",
      correct_answer: "A mechanism that handles asynchronous operations",
      incorrect_answers: [
        "A loop that runs synchronously",
        "A way to create threads",
        "A database connection pool"
      ]
    },
    {
      question: "Which module is used to create a simple web server in Node.js?",
      correct_answer: "http",
      incorrect_answers: ["fs", "path", "url"]
    },
    {
      question: "What does npm stand for?",
      correct_answer: "Node Package Manager",
      incorrect_answers: [
        "New Programming Module",
        "Node Project Manager",
        "Network Package Manager"
      ]
    },
    {
      question: "Node.js is single-threaded but can handle concurrency. How?",
      correct_answer: "Using non-blocking I/O and event loop",
      incorrect_answers: [
        "By creating multiple threads automatically",
        "Using multi-threading by default",
        "With synchronous code only"
      ]
    },
    {
      question: "Which keyword is used to pause execution until a Promise resolves in async/await?",
      correct_answer: "await",
      incorrect_answers: ["yield", "defer", "pause"]
    },
    {
      question: "What is the purpose of process.nextTick()?",
      correct_answer: "To schedule a callback before the next event loop iteration",
      incorrect_answers: [
        "To run code synchronously",
        "To delay execution by 1 second",
        "To create a new thread"
      ]
    },
    {
      question: "Which of these is NOT a phase in the Node.js event loop?",
      correct_answer: "DOM rendering",
      incorrect_answers: ["timers", "poll", "check"]
    },
    {
      question: "How do you handle binary data in Node.js?",
      correct_answer: "Using Buffer",
      incorrect_answers: ["Using String", "Using Array", "Using Object"]
    },
    {
      question: "What is used to serve static files in Express.js?",
      correct_answer: "express.static middleware",
      incorrect_answers: [
        "http.static",
        "fs.serve",
        "path.static"
      ]
    }
  ],

  mathematics: [
    {
      question: "What is 5 + 7?",
      correct_answer: "12",
      incorrect_answers: ["10", "11", "13"]
    }
  ]
};

module.exports = questionBank;