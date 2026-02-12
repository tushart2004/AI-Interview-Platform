# Contributing Guidelines

## Getting Started

1. Clone the repository
2. Follow setup instructions in README.md
3. Create a feature branch
4. Make your changes
5. Submit a pull request

## Code Style

### JavaScript
- Use ES6+ syntax
- Use meaningful variable names
- Add comments for complex logic
- Follow eslint rules

### React Components
```javascript
// Use functional components with hooks
const ComponentName = () => {
  // logic here
  return (
    // JSX here
  );
};
```

### Database Models
```javascript
// Use consistent schema structure
const exampleSchema = new Schema({
  field: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
```

## Commit Messages

Follow conventional commits:
```
feat: add new feature
fix: fix bug
docs: update documentation
style: format code
refactor: reorganize code
test: add tests
```

## Pull Request Process

1. Create a feature branch
2. Implement your feature
3. Write/update tests
4. Update documentation
5. Submit PR with clear description
6. Address review comments
7. Merge after approval

## Testing

- Write tests for new features
- Ensure all tests pass
- Maintain >80% code coverage
- Test edge cases

## Documentation

- Update README.md if needed
- Add JSDoc comments
- Document new endpoints
- Include usage examples

## Reporting Issues

Include:
- Clear description
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots if applicable

## Feature Requests

- Describe the feature
- Explain why it's needed
- Provide use cases
- Suggest implementation

---

Thank you for contributing!
