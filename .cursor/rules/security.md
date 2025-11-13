# Security Rules

## 🔒 Security-First Development

**CRITICAL:** Security is NOT optional. All user content MUST be sanitized before rendering.

---

## ✅ Mandatory: HTML Sanitization

### 1. DOMPurify Setup

**Location:** `src/utils/sanitize.ts`

```typescript
import DOMPurify from "dompurify";
import { marked } from "marked";

/**
 * Configuration for DOMPurify sanitization.
 * NEVER make this less restrictive without security review!
 */
const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "p",
    "br",
    "hr",
    "strong",
    "em",
    "u",
    "s",
    "code",
    "pre",
    "ul",
    "ol",
    "li",
    "a",
    "img",
    "blockquote",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
  ],
  ALLOWED_ATTR: ["href", "src", "alt", "title", "class", "id", "target", "rel"],
  ALLOW_DATA_ATTR: false, // No data-* attributes
  SAFE_FOR_TEMPLATES: true,
  RETURN_TRUSTED_TYPE: false,
};

/**
 * Sanitizes HTML string for safe rendering.
 * ALWAYS use this before rendering user content!
 *
 * @param html - Raw HTML string from user
 * @returns Sanitized HTML safe for rendering
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, SANITIZE_CONFIG);
}

/**
 * Renders Markdown safely to HTML.
 * Combines marked.js parsing with DOMPurify sanitization.
 *
 * @param markdown - Markdown string from user
 * @returns Sanitized HTML
 */
export function renderMarkdown(markdown: string): string {
  const html = marked(markdown);
  return DOMPurify.sanitize(html, SANITIZE_CONFIG);
}

/**
 * Escapes HTML for safe output in text context.
 * Use when you need plain text but want to prevent injection.
 *
 * @param text - User text input
 * @returns Escaped text
 */
export function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
```

### 2. Usage in Components

**CORRECT ✅**

```typescript
import { LitElement, html } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { renderMarkdown, sanitizeHtml } from "../utils/sanitize";

@customElement("dc-text-block")
export class TextBlock extends LitElement {
  @property({ type: Object })
  block!: DocumentBlock;

  render() {
    // Sanitize before rendering
    const safeContent = renderMarkdown(this.block.content);

    return html` <div class="text-block">${unsafeHTML(safeContent)}</div> `;
  }
}
```

**WRONG ❌ - NEVER DO THIS**

```typescript
// WRONG: No sanitization
render() {
  return html`
    <div>${unsafeHTML(this.block.content)}</div>
  `;
}

// WRONG: Using innerHTML
render() {
  const div = document.createElement('div');
  div.innerHTML = this.block.content;  // XSS VULNERABILITY!
  return div;
}

// WRONG: Direct interpolation of user content
render() {
  return html`
    <div>${this.block.content}</div>  // Lit escapes but loses HTML structure
  `;
}
```

---

## 🛡️ Input Validation

### 1. File Upload Validation

```typescript
/**
 * Validates image file for upload.
 * Checks type and size to prevent attacks.
 */
function validateImageFile(file: File): {
  valid: boolean;
  error?: string;
} {
  // Allowed MIME types
  const ALLOWED_TYPES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml'
  ];

  // Max size: 5MB
  const MAX_SIZE = 5 * 1024 * 1024;

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type: ${file.type}. Allowed: JPEG, PNG, GIF, WebP, SVG`
    };
  }

  if (file.size > MAX_SIZE) {
    return {
      valid: false,
      error: `File too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Max: 5MB`
    };
  }

  return { valid: true };
}

// Usage in component
handleFileUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  const validation = validateImageFile(file);
  if (!validation.valid) {
    this.showError(validation.error!);
    return;
  }

  // Proceed with upload
  this.uploadImage(file);
}
```

### 2. JSON Import Validation

```typescript
/**
 * Type guard for validating imported document data.
 * Prevents malicious JSON from corrupting app state.
 */
function isValidDocumentData(data: unknown): data is {
  title: string;
  description?: string;
  blocks: DocumentBlock[];
} {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const obj = data as Record<string, unknown>;

  // Required: title
  if (typeof obj.title !== 'string') {
    return false;
  }

  // Optional: description
  if (obj.description !== undefined && typeof obj.description !== 'string') {
    return false;
  }

  // Required: blocks array
  if (!Array.isArray(obj.blocks)) {
    return false;
  }

  // Validate each block
  return obj.blocks.every(isValidBlock);
}

function isValidBlock(block: unknown): block is DocumentBlock {
  if (typeof block !== 'object' || block === null) {
    return false;
  }

  const b = block as Record<string, unknown>;

  return (
    typeof b.id === 'string' &&
    typeof b.type === 'string' &&
    typeof b.content === 'string' &&
    (b.children === undefined || Array.isArray(b.children))
  );
}

// Usage in import
importDocument(jsonString: string) {
  try {
    const data = JSON.parse(jsonString) as unknown;

    if (!isValidDocumentData(data)) {
      throw new Error('Invalid document structure');
    }

    // Sanitize all content fields
    const sanitizedBlocks = sanitizeBlocksRecursively(data.blocks);

    this.state.title = data.title;
    this.state.description = data.description || '';
    this.state.blocks = sanitizedBlocks;
  } catch (error) {
    console.error('Import failed:', error);
    throw new Error('Failed to import document: Invalid format');
  }
}

/**
 * Recursively sanitizes all content in blocks.
 */
function sanitizeBlocksRecursively(blocks: DocumentBlock[]): DocumentBlock[] {
  return blocks.map(block => ({
    ...block,
    content: sanitizeHtml(block.content),
    children: block.children
      ? sanitizeBlocksRecursively(block.children)
      : undefined
  }));
}
```

---

## 🚫 XSS Prevention

### 1. Attribute Safety

**CORRECT ✅**

```typescript
render() {
  const blockId = this.block.id;  // From trusted source
  const userTitle = escapeHtml(this.block.metadata?.title as string);

  return html`
    <div
      data-block-id="${blockId}"
      title="${userTitle}"
      class="block"
    >
      ${this.renderContent()}
    </div>
  `;
}
```

**WRONG ❌**

```typescript
// WRONG: Unescaped user data in attributes
render() {
  const userScript = this.block.metadata?.onClick;  // Could be malicious!

  return html`
    <div onclick="${userScript}">  // XSS VULNERABILITY!
      Content
    </div>
  `;
}
```

### 2. Event Handler Safety

**CORRECT ✅**

```typescript
@customElement("dc-button")
export class Button extends LitElement {
  @property({ type: String })
  label = "Click me";

  // Event handler defined in component
  private handleClick() {
    this.dispatchEvent(
      new CustomEvent("dc-click", {
        detail: { timestamp: Date.now() },
      })
    );
  }

  render() {
    return html`
      <button @click=${this.handleClick}>${escapeHtml(this.label)}</button>
    `;
  }
}
```

**WRONG ❌**

```typescript
// WRONG: User-supplied event handlers
render() {
  const userHandler = this.block.metadata?.onClick;  // Malicious code!

  return html`
    <button onclick="${userHandler}">  // XSS!
      Click
    </button>
  `;
}
```

---

## 🔐 Content Security Policy

**Add to HTML template:**

```html
<meta
  http-equiv="Content-Security-Policy"
  content="
  default-src 'self';
  script-src 'self' 'unsafe-eval';
  style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net;
  img-src 'self' data: https:;
  font-src 'self' https://cdn.jsdelivr.net;
  connect-src 'self' https://api.example.com;
  frame-src 'none';
  object-src 'none';
  base-uri 'self';
"
/>
```

---

## 🧪 Security Testing

### 1. XSS Attack Tests

```typescript
import { describe, it, expect } from "vitest";
import { sanitizeHtml, renderMarkdown } from "./sanitize";

describe("Security: XSS Prevention", () => {
  it("removes script tags", () => {
    const malicious = '<script>alert("XSS")</script>Hello';
    const safe = sanitizeHtml(malicious);

    expect(safe).not.toContain("<script>");
    expect(safe).not.toContain("alert");
    expect(safe).toBe("Hello");
  });

  it("removes onclick handlers", () => {
    const malicious = '<div onclick="alert(1)">Click</div>';
    const safe = sanitizeHtml(malicious);

    expect(safe).not.toContain("onclick");
    expect(safe).not.toContain("alert");
  });

  it("removes javascript: URLs", () => {
    const malicious = '<a href="javascript:alert(1)">Link</a>';
    const safe = sanitizeHtml(malicious);

    expect(safe).not.toContain("javascript:");
  });

  it("sanitizes markdown with HTML", () => {
    const malicious = "# Title\n<script>alert(1)</script>";
    const safe = renderMarkdown(malicious);

    expect(safe).toContain("<h1>");
    expect(safe).not.toContain("<script>");
  });
});
```

### 2. File Upload Tests

```typescript
describe("Security: File Validation", () => {
  it("rejects executable files", () => {
    const file = new File(["content"], "malware.exe", {
      type: "application/x-msdownload",
    });

    const result = validateImageFile(file);
    expect(result.valid).toBe(false);
  });

  it("rejects oversized files", () => {
    const largeData = new ArrayBuffer(10 * 1024 * 1024); // 10MB
    const file = new File([largeData], "large.jpg", {
      type: "image/jpeg",
    });

    const result = validateImageFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("too large");
  });
});
```

---

## 🚨 Security Checklist

Before committing code, verify:

- [ ] All user content sanitized with DOMPurify
- [ ] No direct `innerHTML` usage
- [ ] File uploads validated (type + size)
- [ ] JSON imports validated with type guards
- [ ] No user-supplied event handlers
- [ ] Attributes properly escaped
- [ ] Security tests written
- [ ] No `eval()` or `Function()` constructor
- [ ] No `dangerouslySetInnerHTML` equivalent
- [ ] CSP headers configured

---

## 📚 Security Resources

**Documentation:**

- `docs/GP.md` - SEC-001 to SEC-005 requirements
- `docs/QUICK_START_V2.md` - DOMPurify setup guide

**Code References:**

- `src/utils/sanitize.ts` - Sanitization utilities
- `src/types/document.ts` - Type definitions

**External:**

- [DOMPurify Documentation](https://github.com/cure53/DOMPurify)
- [OWASP XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)

---

**Remember:** Security vulnerabilities can compromise user data. When in doubt, sanitize!
