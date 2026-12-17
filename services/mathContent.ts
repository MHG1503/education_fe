import DOMPurify from "dompurify";
import { convertLatexToMathMl } from "mathlive";

const escapeHtml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const formulaPattern = /(\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\$([^$\n]+?)\$|\\\(([^\n]+?)\\\))/g;

const renderTextFormulas = (text: string) => {
  let cursor = 0;
  let output = "";
  for (const match of text.matchAll(formulaPattern)) {
    const index = match.index ?? 0;
    output += escapeHtml(text.slice(cursor, index));
    const latex = match[2] ?? match[3] ?? match[4] ?? match[5] ?? "";
    const display = match[0].startsWith("$$") || match[0].startsWith("\\[");
    try {
      const mathMl = convertLatexToMathMl(latex, { generateID: false });
      if (!mathMl.trim()) throw new Error("Unsupported formula");
      output += `<span class="rendered-formula${display ? " rendered-formula-block" : ""}"><math xmlns="http://www.w3.org/1998/Math/MathML" display="${display ? "block" : "inline"}">${mathMl}</math></span>`;
    } catch {
      output += escapeHtml(match[0]);
    }
    cursor = index + match[0].length;
    // Công thức một dòng riêng đã tự xuống dòng, bỏ bớt một dấu xuống dòng liền sau.
    if (display && text[cursor] === "\n") cursor += 1;
  }
  return output + escapeHtml(text.slice(cursor));
};

// Dấu "<" trong "$a<b$" không phải thẻ HTML; nếu để nguyên, trình lọc sẽ nuốt mất phần chữ phía sau.
const notATag = /<(?!\/?[a-z][a-z0-9]*(?:\s+[\w-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s<>]+))*\s*\/?>|!--)/gi;

export const renderMathContent = (content: string) => {
  const template = document.createElement("template");
  template.innerHTML = DOMPurify.sanitize((content || "").replace(notATag, "&lt;"));
  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
  textNodes.forEach((node) => {
    const wrapper = document.createElement("span");
    wrapper.innerHTML = renderTextFormulas(node.data);
    node.replaceWith(...Array.from(wrapper.childNodes));
  });
  return template.innerHTML;
};
