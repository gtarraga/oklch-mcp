# Changelog

All notable changes to the Color Converter MCP Server will be documented in this file.

## [1.0.0] - 2024-12-19

### Added
- Initial release of Color Converter MCP Server
- Extracted color conversion logic from OKLCH Color Picker & Converter website
- Four main MCP tools:
  - `convert_color`: Convert between color formats
  - `parse_color`: Parse and validate color strings
  - `get_color_info`: Get comprehensive color information
  - `convert_batch`: Batch color conversion
- Support for 11 color formats: OKLCH, LCH, RGB, HSL, HEX, LAB, OKLAB, P3, REC2020, Linear RGB
- Configurable precision for numeric outputs
- Comprehensive gamut analysis (sRGB, P3, REC2020)
- Flexible input parsing supporting CSS colors, hex notation, and space-separated values
- Complete documentation and usage examples

### Technical Details
- Built with TypeScript and the MCP SDK
- Uses Culori library for accurate color space conversions
- Lean implementation focusing on core conversion functionality
- Error handling for invalid inputs
- Support for alpha/transparency channels