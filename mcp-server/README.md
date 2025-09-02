# Color Converter MCP Server

A lean and simple Model Context Protocol (MCP) server that provides color conversion tools between various color formats including OKLCH, LCH, RGB, HSL, HEX, LAB, and more.

This server extracts the core color conversion logic from the [OKLCH Color Picker & Converter](https://oklch.com/) website and makes it available as MCP tools.

## Features

- **Convert between color formats**: OKLCH, LCH, RGB, HSL, HEX, LAB, OKLAB, P3, REC2020, Linear RGB
- **Parse and validate colors**: Support for CSS colors, hex notation, and space-separated values
- **Comprehensive color analysis**: Get gamut information and all format representations
- **Batch processing**: Convert multiple colors at once
- **Configurable precision**: Control decimal precision for numeric values

## Installation

```bash
cd mcp-server
npm install
npm run build
```

## Usage

The server provides four main tools:

### 1. `convert_color`

Convert a single color from one format to another.

**Parameters:**
- `color` (string): Color value to convert (e.g., "#ff0000", "rgb(255, 0, 0)", "oklch(0.7 0.15 30)")
- `to_format` (string): Target format (oklch, lch, rgb, hsl, hex, lab, oklab, p3, rec2020, lrgb)
- `precision` (number, optional): Decimal precision for numeric values (default: 4)

**Example:**
```json
{
  "color": "#ff0000",
  "to_format": "oklch",
  "precision": 4
}
```

### 2. `parse_color`

Parse and validate a color string, returning detailed information about the color.

**Parameters:**
- `color` (string): Color value to parse

**Example:**
```json
{
  "color": "oklch(0.7 0.15 30)"
}
```

### 3. `get_color_info`

Get comprehensive information about a color including gamut, space, and all format representations.

**Parameters:**
- `color` (string): Color value to analyze

**Example:**
```json
{
  "color": "#ff0000"
}
```

### 4. `convert_batch`

Convert multiple colors at once to a target format.

**Parameters:**
- `colors` (array): Array of color values to convert
- `to_format` (string): Target format for all colors
- `precision` (number, optional): Decimal precision for numeric values (default: 4)

**Example:**
```json
{
  "colors": ["#ff0000", "rgb(0, 255, 0)", "hsl(240, 100%, 50%)"],
  "to_format": "oklch",
  "precision": 4
}
```

## Supported Color Formats

### Input Formats
The server can parse any CSS-valid color format:
- **HEX**: `#ff0000`, `#f00`, `#ff0000ff`
- **RGB**: `rgb(255, 0, 0)`, `rgba(255, 0, 0, 0.5)`
- **HSL**: `hsl(0, 100%, 50%)`, `hsla(0, 100%, 50%, 0.5)`
- **OKLCH**: `oklch(0.7 0.15 30)`, `oklch(0.7 0.15 30 / 50%)`
- **LCH**: `lch(70 65 30)`, `lch(70 65 30 / 50%)`
- **LAB**: `lab(70 20 -30)`
- **OKLAB**: `oklab(0.7 0.1 -0.05)`
- **P3**: `color(display-p3 1 0 0)`
- **REC2020**: `color(rec2020 1 0 0)`
- **Space-separated values**: `0.7 0.15 30` (interpreted as OKLCH)
- **CSS property format**: `color: #ff0000`

### Output Formats
- **oklch**: CSS OKLCH format
- **lch**: CSS LCH format
- **rgb**: CSS RGB format
- **hsl**: CSS HSL format
- **hex**: Hexadecimal notation
- **lab**: CSS LAB format
- **oklab**: CSS OKLAB format
- **p3**: CSS P3 color space format
- **rec2020**: CSS REC2020 color space format
- **lrgb**: Linear RGB values
- **numbers**: Comma-separated numeric values

## Color Spaces and Gamut

The server provides information about which color gamuts a color fits within:
- **sRGB**: Standard RGB color space
- **P3**: Display P3 color space (wider than sRGB)
- **REC2020**: Rec. 2020 color space (wider than P3)

## Running the Server

```bash
npm start
```

The server runs on stdio and communicates using the MCP protocol.

## Integration

To use this server with an MCP client, add it to your MCP configuration:

```json
{
  "mcpServers": {
    "color-converter": {
      "command": "node",
      "args": ["/path/to/mcp-server/dist/index.js"]
    }
  }
}
```

## Examples

### Convert HEX to OKLCH
```json
Input: { "color": "#ff0000", "to_format": "oklch" }
Output: { "success": true, "result": "oklch(0.6279 0.2576 29.2339)" }
```

### Get comprehensive color information
```json
Input: { "color": "#ff0000" }
Output: {
  "success": true,
  "gamut_info": { "in_srgb": true, "in_p3": true, "in_rec2020": true },
  "all_formats": {
    "oklch": "oklch(0.6279 0.2576 29.2339)",
    "lch": "lch(53.2408 104.5518 40.8526)",
    "rgb": "rgb(255, 0, 0)",
    "hsl": "hsl(0, 100%, 50%)",
    "hex": "#ff0000",
    ...
  }
}
```

### Batch conversion
```json
Input: { 
  "colors": ["#ff0000", "#00ff00", "#0000ff"], 
  "to_format": "oklch" 
}
Output: {
  "success": true,
  "results": [
    { "success": true, "result": "oklch(0.6279 0.2576 29.2339)" },
    { "success": true, "result": "oklch(0.8664 0.2948 142.4953)" },
    { "success": true, "result": "oklch(0.4520 0.3134 264.0520)" }
  ],
  "summary": { "total": 3, "successful": 3, "failed": 0 }
}
```

## Why OKLCH?

OKLCH is a modern color space that offers several advantages over traditional RGB and HSL:

- **Perceptually uniform**: Equal changes in values result in equal visual differences
- **Predictable contrast**: Lightness values directly correspond to perceived brightness
- **Wide gamut support**: Can represent colors beyond sRGB for modern displays
- **No hue shift**: Changing chroma doesn't affect hue (unlike LCH/LAB)
- **Native browser support**: Modern browsers support OKLCH CSS syntax

## License

MIT License - Based on the original OKLCH Color Picker & Converter project.