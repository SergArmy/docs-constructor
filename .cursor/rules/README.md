# Cursor AI Rules System

## 📖 Overview

This folder contains specialized rule sets for Cursor AI to understand project context, architecture, and coding standards.

---

## 📂 Rules Structure

```
.
├── .cursorrules                      # Main rules (always loaded)
└── .cursor/
    └── rules/
        ├── README.md                 # This file
        ├── tree-operations.md        # Tree structure rules
        └── security.md               # Security requirements
```

---

## 📋 Rules Index

### 1. `.cursorrules` (Main Rules)

**Always Active** - Core project rules

**Contents:**
- Project overview and mission
- Core architecture principles
- Technology stack
- Code organization
- Coding standards (TypeScript, Lit, MobX, Shoelace)
- Testing requirements
- Documentation standards
- Code review checklist
- Essential documentation links
- Common pitfalls

**Size:** ~480 lines  
**Scope:** General development guidance  
**Priority:** HIGH

---

### 2. `tree-operations.md`

**Focus:** Recursive tree data structure

**Contents:**
- Tree structure requirements
- Correct patterns for tree operations
- Finding, adding, removing, moving blocks
- Counting nodes and validation
- Flattening and building trees
- Rendering trees in Lit
- Testing tree operations
- Common mistakes to avoid

**Use When:**
- Working with DocumentBlock structure
- Implementing block management
- Creating tree-based components
- Debugging tree operations

**Size:** ~450 lines  
**Key Functions:** `findBlockById`, `addBlockToParent`, `removeBlock`, `validateTree`

---

### 3. `security.md`

**Focus:** Security-first development

**Contents:**
- DOMPurify setup and usage
- HTML sanitization requirements
- Input validation (files, JSON)
- XSS prevention
- Content Security Policy
- Security testing
- Security checklist

**Use When:**
- Rendering user content
- Handling file uploads
- Importing/exporting data
- Working with HTML/Markdown
- Creating new components that display user content

**Size:** ~400 lines  
**Key Function:** `sanitizeHtml`, `renderMarkdown`, `validateImageFile`

---

## 🎯 When to Reference Each Rule

### Starting New Feature
→ Read `.cursorrules` for overview

### Working with Blocks/Tree Structure
→ Reference `tree-operations.md`

### Rendering User Content
→ Check `security.md` first

### Code Review
→ Use checklist in `.cursorrules`

---

## 📖 How Cursor Uses These Rules

### Automatic Context
Cursor loads `.cursorrules` automatically for every chat.

### Explicit Reference
Mention specific rule files in prompts:

```
"Follow the tree operations from .cursor/rules/tree-operations.md"
"Check security.md for sanitization requirements"
```

### Rule Priority
1. `.cursorrules` - Always active
2. Specialized rules - On demand or auto-detected
3. Project documentation - When explicitly referenced

---

## 🔄 Keeping Rules Updated

### When to Update

**`.cursorrules`:**
- New technologies added
- Architecture changes
- Coding standards updated
- Common patterns emerge

**`tree-operations.md`:**
- New tree operations added
- Algorithm improvements
- Edge cases discovered

**`security.md`:**
- New security vulnerabilities
- Sanitization config changes
- Additional validation rules

### Update Process

1. Identify what changed in codebase
2. Update corresponding rule file
3. Keep examples synchronized with actual code
4. Test AI understanding with sample prompts
5. Document update in commit message

---

## 🎓 Rule Writing Best Practices

### ✅ DO

- **Be specific:** Reference actual files and line numbers
- **Show examples:** Provide code snippets
- **Explain why:** Not just what, but why it matters
- **Keep concise:** Each rule < 500 lines
- **Use structure:** Headers, lists, code blocks
- **Link docs:** Reference existing documentation

### ❌ DON'T

- **Be vague:** "Try to follow best practices"
- **Just list rules:** Explain with context
- **Duplicate:** Link to other rules instead
- **Go too deep:** Save details for actual docs
- **Forget updates:** Keep in sync with code

---

## 📊 Rules Coverage

| Topic | Coverage | Rule File |
|-------|----------|-----------|
| **Project Overview** | ✅ Complete | `.cursorrules` |
| **Architecture** | ✅ Complete | `.cursorrules` |
| **Technology Stack** | ✅ Complete | `.cursorrules` |
| **Coding Standards** | ✅ Complete | `.cursorrules` |
| **Tree Operations** | ✅ Complete | `tree-operations.md` |
| **Security** | ✅ Complete | `security.md` |
| **Testing** | ⚠️ Basic | `.cursorrules` |
| **Performance** | ⚠️ Minimal | - |
| **Deployment** | ❌ Not covered | - |

---

## 🚀 Quick Start for New Contributors

### 1. Read Main Rules
```
Open: .cursorrules
Time: 10 minutes
```

### 2. Understand Tree Structure
```
Open: .cursor/rules/tree-operations.md
Time: 15 minutes
Focus: Sections 1-5
```

### 3. Security Requirements
```
Open: .cursor/rules/security.md
Time: 10 minutes
Focus: HTML Sanitization section
```

### 4. Try AI Assistant
```
Ask Cursor: "How do I add a new block to the tree?"
Expected: References tree-operations.md
```

---

## 📝 Example Prompts

### Good Prompts (Leverage Rules)

```
"Create a new text block component following the patterns 
from .cursorrules and ensuring security from security.md"

"I need to move a block between parents. Show me the correct 
way according to tree-operations.md"

"Review this code for security issues based on security.md"
```

### Better Prompts (More Specific)

```
"Create dc-text-block component using:
- Lit decorators from .cursorrules
- DOMPurify sanitization from security.md
- Tree structure from tree-operations.md
Follow the component structure example in .cursorrules"
```

---

## 🔗 Related Documentation

### Project Docs
- `docs/README.md` - Documentation navigation
- `docs/GP.md` - Complete technical requirements
- `docs/QUICK_START_V2.md` - Setup and examples
- `TECH_STACK.md` - Technologies and state

### Code References
- `src/types/document.ts` - Type definitions
- `src/utils/tree-operations.ts` - Tree utilities
- `src/utils/sanitize.ts` - Security utilities

---

## 💡 Tips for Using Rules

1. **Start broad, then specific**
   - First prompt references `.cursorrules`
   - Follow-up references specialized rules

2. **Combine rules**
   - "Following tree-operations.md and security.md..."

3. **Verify understanding**
   - Ask AI to explain rule before applying

4. **Report gaps**
   - If AI misunderstands, update rules

5. **Keep evolving**
   - Rules should grow with project

---

## 📈 Metrics

**Total Rules:** 3 files  
**Total Lines:** ~1,330 lines  
**Coverage:** Core development patterns  
**Last Updated:** 2024-11-13  
**Status:** ✅ Active

---

## 🤝 Contributing to Rules

### Adding New Rule File

1. Create `.cursor/rules/new-topic.md`
2. Follow structure of existing rules
3. Keep under 500 lines
4. Add entry to this README
5. Reference from `.cursorrules` if needed

### Rule Template

```markdown
# [Topic] Rules

## 📋 Overview
Brief description of what this rule covers

## ✅ Correct Patterns
Show the right way to do things

## ❌ Incorrect Patterns
Show what to avoid and why

## 🧪 Testing
How to test this pattern

## 📚 References
Links to relevant docs
```

---

**Maintained by:** Development Team  
**Questions:** Check `docs/README.md` or create issue

