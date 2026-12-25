// Should be detected
element.innerHTML = req.query.name;

// Should be detected
element.outerHTML = userInput;

// Should be detected
document.write(userInput);

// Should NOT be detected
element.textContent = userInput;

// Should NOT be detected
const element = <div>{userInput}</div>;
