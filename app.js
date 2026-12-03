/**
 * Charge le fichier Article.md sans le modifier et l'affiche dans #content.
 */
async function loadArticle() {
  const container = document.getElementById("content");

  try {
    const response = await fetch("./Article.md", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Impossible de charger Article.md (${response.status})`);
    }

    const markdown = await response.text();

    if (window.marked) {
      window.marked.setOptions({
        gfm: true,
        breaks: true,
      });
      container.innerHTML = window.marked.parse(markdown);

      if (window.hljs) {
        container.querySelectorAll("pre code").forEach((block) => {
          window.hljs.highlightElement(block);
        });
      }
    } else {
      renderFallbackMarkdown(markdown, container);
    }

    const firstHeading = container.querySelector("h1");
    if (firstHeading && firstHeading.textContent) {
      document.title = firstHeading.textContent.trim();
    }
  } catch (err) {
    container.innerHTML = "";
    const p = document.createElement("p");
    p.className = "error";
    p.textContent = err instanceof Error ? err.message : "Erreur lors du chargement de l'article.";
    container.appendChild(p);
  }
}

/**
 * Parseur Markdown minimal de secours si le CDN est inaccessible.
 */
function renderFallbackMarkdown(md, container) {
  container.innerHTML = "";
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      const pre = document.createElement("pre");
      const code = document.createElement("code");
      code.textContent = codeLines.join("\n");
      pre.appendChild(code);
      container.appendChild(pre);
      i++;
      continue;
    }

    if (line.startsWith("# ")) {
      const h1 = document.createElement("h1");
      appendInlineFormatting(line.slice(2), h1);
      container.appendChild(h1);
      i++;
      continue;
    }

    if (line.startsWith("## ")) {
      const h2 = document.createElement("h2");
      appendInlineFormatting(line.slice(3), h2);
      container.appendChild(h2);
      i++;
      continue;
    }

    if (line.startsWith("- ")) {
      const ul = document.createElement("ul");
      while (i < lines.length && lines[i].startsWith("- ")) {
        const li = document.createElement("li");
        appendInlineFormatting(lines[i].slice(2), li);
        ul.appendChild(li);
        i++;
      }
      container.appendChild(ul);
      continue;
    }

    if (line.trim() === "") {
      i++;
      continue;
    }

    const p = document.createElement("p");
    appendInlineFormatting(line, p);
    container.appendChild(p);
    i++;
  }
}

function appendInlineFormatting(text, parent) {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const token = match[0];
    if (token.startsWith("**")) {
      const strong = document.createElement("strong");
      strong.textContent = token.slice(2, -2);
      parent.appendChild(strong);
    } else if (token.startsWith("`")) {
      const code = document.createElement("code");
      code.textContent = token.slice(1, -1);
      parent.appendChild(code);
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parent.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
}

document.addEventListener("DOMContentLoaded", loadArticle);
