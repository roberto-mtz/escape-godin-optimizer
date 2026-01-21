# CLAUDE.md - AI Assistant Guidelines

This document provides guidance for AI assistants working on the escape-godin-optimizer codebase.

## Project Overview

**escape-godin-optimizer** is a vacation optimizer tool designed to help users maximize their vacation time based on Mexican holidays and official days off. The goal is to help users find the optimal combination of vacation days to create the longest possible breaks.

### Project Purpose
- Optimize vacation day usage around Mexican federal holidays
- Calculate "bridge days" (puentes) for maximum time off
- Provide recommendations for vacation planning

## Repository Status

This is a **newly initialized repository** in its early development stage. The project requires:
- Technology stack setup
- Core algorithm implementation
- User interface (if applicable)
- Testing infrastructure

## Development Guidelines

### Language Conventions

- **Primary language**: Spanish for user-facing content and documentation
- **Code**: English for variable names, functions, and code comments
- **Commits**: English commit messages following conventional commit format

### Code Style

When implementing code, follow these conventions:

1. **Naming**:
   - Use camelCase for variables and functions
   - Use PascalCase for classes and components
   - Use UPPER_SNAKE_CASE for constants

2. **Documentation**:
   - Add JSDoc/TSDoc comments for public functions
   - Keep README.md updated with setup instructions
   - Document Mexican holiday data sources

3. **Error Handling**:
   - Validate user inputs at system boundaries
   - Provide meaningful error messages in Spanish for user-facing errors

### Recommended Project Structure

```
escape-godin-optimizer/
├── src/
│   ├── data/           # Mexican holidays data
│   ├── services/       # Business logic (optimizer algorithms)
│   ├── utils/          # Utility functions (date handling)
│   └── index.ts        # Entry point
├── tests/              # Test files
├── docs/               # Additional documentation
├── package.json
├── tsconfig.json
├── README.md
└── CLAUDE.md
```

## Mexican Holidays Reference

When implementing, consider these official Mexican federal holidays (días de asueto obligatorio):

| Date | Holiday |
|------|---------|
| January 1 | Año Nuevo |
| First Monday of February | Día de la Constitución |
| Third Monday of March | Natalicio de Benito Juárez |
| May 1 | Día del Trabajo |
| September 16 | Día de la Independencia |
| Third Monday of November | Revolución Mexicana |
| December 25 | Navidad |

Note: Presidential inauguration day (every 6 years) is also a federal holiday.

## Development Workflow

### Getting Started (Once Set Up)

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

### Git Workflow

1. Create feature branches from main
2. Use conventional commits:
   - `feat:` for new features
   - `fix:` for bug fixes
   - `docs:` for documentation
   - `test:` for tests
   - `refactor:` for code refactoring

3. Keep commits atomic and focused

### Testing

- Write unit tests for optimization algorithms
- Test edge cases around year boundaries
- Verify holiday date calculations for leap years
- Test with different year ranges

## Key Implementation Considerations

### Date Handling

- Use a reliable date library (e.g., date-fns, dayjs)
- Handle timezone considerations (Mexico has multiple time zones)
- Account for movable holidays (those that move to Monday)

### Algorithm Requirements

The optimizer should:
1. Accept a year and number of available vacation days
2. Consider all federal holidays for that year
3. Calculate optimal day combinations for maximum consecutive days off
4. Return ranked recommendations with:
   - Start and end dates
   - Number of vacation days used
   - Total consecutive days off
   - Efficiency ratio

### Data Sources

- Mexican federal government official calendar
- Keep holiday data updated annually
- Consider regional/state-specific holidays as optional enhancement

## AI Assistant Instructions

When working on this codebase:

1. **Respect project language conventions**: User-facing text in Spanish, code in English
2. **Keep it simple**: Start with core functionality before adding features
3. **Test thoroughly**: Date calculations are error-prone; write comprehensive tests
4. **Document data sources**: Always cite where holiday information comes from
5. **Consider edge cases**: Year boundaries, leap years, holiday changes
6. **Ask for clarification**: If requirements are unclear, ask before implementing

## Future Enhancements (Not in Scope Yet)

- Web interface for interactive vacation planning
- Calendar export (iCal, Google Calendar)
- Regional holiday support
- Multi-year planning
- Integration with HR systems
- Mobile application

---

*Last updated: January 2026*
