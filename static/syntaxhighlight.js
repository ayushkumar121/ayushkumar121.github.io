const codeElements = document.querySelectorAll('pre');

// innerText turns &lt; back into <, so escape it again before using innerHTML
function escapeHtml(text) {
	return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function tokenIsString(token) {
	return token != null && token.startsWith("\"") && token.endsWith("\"");
}

function tokenIsNumber(token) {
	return token != null && /^-?\d\.?\d*$/.test(token);
}

function applySyntaxHighlightingForShell(codeElem) {
	console.log("Applying syntax highing for shell", codeElem);
	
	const text = escapeHtml(codeElem.innerText);
	const lines = text.trim().split('\n').map(line => line.trimLeft());

	const shellCommands = ["ls", "ln", "cd", "mv", "mkdir", "rm", "kill", "find", "head", "printf", 
                            "xxd", "git", "sha1sum"];
	
	let newBody = "";
	for (const line of lines) {
		if (line.startsWith("$")) {
			newBody += "<span class='code-bold'>";

			const commentIndex = line.indexOf('#');
			const codeLine = (commentIndex != -1) ? line.slice(0, commentIndex): line;
			const commentLine = (commentIndex != -1) ? line.slice(commentIndex) : null;

			const tokens = codeLine.split(' ').map(token => token.trim());

			for (const token of tokens) {
				if (token == '$') {
					newBody += "<span class='code-keyword'>$</span> ";
				} else if (tokenIsString(token)) {
					newBody += "<span class='code-string'>"+token+"</span> ";
				} else if (tokenIsNumber(token)) {
					newBody += "<span class='code-number'>"+token+"</span> ";
				} else if (shellCommands.includes(token)) {
					newBody += "<span class='code-identifier'>"+token+"</span> ";
				} else {
					newBody += token + " ";
				}
			}

			if (commentLine != null) {
				newBody += "<span class='code-comment'>"+commentLine+"</span>";
			}

			newBody += "</span> ";
		} else {
			newBody += line + " ";
		}
		newBody += "\n";
	}

	codeElem.innerHTML = newBody;
}


function applySyntaxHighlightingForC(codeElem) {
    console.log("Applying syntax highlighting for C", codeElem);

    const text = escapeHtml(codeElem.innerText);

    const keywords = new Set([
        "auto", "break", "case", "char", "const",
        "continue", "default", "do", "double",
        "else", "enum", "extern", "float", "for",
        "goto", "if", "inline", "int", "long",
        "register", "restrict", "return", "short",
        "signed", "sizeof", "static", "struct",
        "switch", "typedef", "union", "unsigned",
        "void", "volatile", "while", "_Alignas",
        "_Alignof", "_Atomic", "_Bool", "_Complex",
        "_Generic", "_Imaginary", "_Noreturn",
        "_Static_assert", "_Thread_local"
    ]);

    const types = new Set([
        "bool", "size_t", "NULL",
        "uint8_t", "uint16_t", "uint32_t", "uint64_t",
        "int8_t", "int16_t", "int32_t", "int64_t"
    ]);

    const lines = text.split('\n');

    let newBody = "";

    for (const line of lines) {
        // Preprocessor directives
        if (/^\s*#/.test(line)) {
            newBody += "<span class='code-keyword'>" +
                line.replace(/^(\s*#\w+)/, "$1") +
                "</span>\n";
            continue;
        }

        // Tokenize C source
        const tokenRegex =
            /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*|\/\*[\s\S]*?\*\/|0[xX][\da-fA-F]+|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|\b[a-zA-Z_]\w*\b)/g;

        let result = "";
        let lastIndex = 0;
        let match;

        while ((match = tokenRegex.exec(line)) !== null) {
            const token = match[0];

            result += line.slice(lastIndex, match.index);

            if (token.startsWith('//') || token.startsWith('/*')) {
                result += `<span class='code-comment'>${token}</span>`;
            } else if (token.startsWith('"') || token.startsWith("'")) {
                result += `<span class='code-string'>${token}</span>`;
            } else if (/^(0[xX][\da-fA-F]+|\d)/.test(token)) {
                result += `<span class='code-number'>${token}</span>`;
            } else if (keywords.has(token)) {
                result += `<span class='code-keyword'>${token}</span>`;
            } else if (types.has(token)) {
                result += `<span class='code-type'>${token}</span>`;
            } else if (/^[a-zA-Z_]\w*(?=\s*\()/.test(token)) {
                result += `<span class='code-identifier'>${token}</span>`;
            } else {
                result += token;
            }

            lastIndex = match.index + token.length;

            // Stop processing after a line comment
            if (token.startsWith('//')) break;
        }

        result += line.slice(lastIndex);
        newBody += result + "\n";
    }

    codeElem.innerHTML = newBody;
}


function applySyntaxHighlighting() {
	for (const codeElem of codeElements) {
		const lang = codeElem?.dataset["lang"];
		if (lang === "shell") {
			applySyntaxHighlightingForShell(codeElem);
		} else if (lang === "c") {
			applySyntaxHighlightingForC(codeElem);
		}
	}
}

applySyntaxHighlighting();