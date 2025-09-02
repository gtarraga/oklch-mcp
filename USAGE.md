# Color Converter MCP Server - Usage Examples

This document provides practical examples of using the Color Converter MCP server tools.

## Tool Examples

### 1. Basic Color Conversion

Convert a hex color to OKLCH:
```json
{
  "tool": "convert_color",
  "arguments": {
    "color": "#ff6b35",
    "to_format": "oklch"
  }
}
```

Response:
```json
{
  "success": true,
  "result": "oklch(0.7089 0.1546 49.4961)",
  "original_color": "#ff6b35",
  "target_format": "oklch"
}
```

### 2. Parse Color Information

Parse and validate a color string:
```json
{
  "tool": "parse_color",
  "arguments": {
    "color": "hsl(210, 50%, 60%)"
  }
}
```

Response:
```json
{
  "success": true,
  "original_input": "hsl(210, 50%, 60%)",
  "detected_format": "hsl",
  "parsed_color": {
    "mode": "hsl",
    "h": 210,
    "s": 0.5,
    "l": 0.6
  }
}
```

### 3. Comprehensive Color Analysis

Get all information about a color:
```json
{
  "tool": "get_color_info",
  "arguments": {
    "color": "oklch(0.8 0.15 180)"
  }
}
```

Response:
```json
{
  "success": true,
  "original_input": "oklch(0.8 0.15 180)",
  "gamut_info": {
    "in_srgb": false,
    "in_p3": true,
    "in_rec2020": true
  },
  "all_formats": {
    "oklch": "oklch(0.8 0.15 180)",
    "lch": "lch(82.9978 56.5685 192.1770)",
    "rgb": "rgb(46, 218, 211)",
    "hsl": "hsl(177, 71%, 52%)",
    "hex": "#2edad3",
    "lab": "lab(82.9978 -26.3348 -51.1398)",
    "oklab": "oklab(0.8 -0.0663 -0.1299)",
    "p3": "color(display-p3 0.2678 0.8524 0.8183)",
    "rec2020": "color(rec2020 0.4089 0.8234 0.7924)",
    "lrgb": "Linear RGB: 0.00406, 0.66450, 0.62621",
    "numbers": "0.8, 0.15, 180"
  }
}
```

### 4. Batch Color Conversion

Convert multiple colors to the same format:
```json
{
  "tool": "convert_batch",
  "arguments": {
    "colors": ["#ff0000", "#00ff00", "#0000ff", "hsl(60, 100%, 50%)"],
    "to_format": "oklch",
    "precision": 3
  }
}
```

Response:
```json
{
  "success": true,
  "results": [
    {
      "success": true,
      "result": "oklch(0.628 0.258 29.234)",
      "original_color": "#ff0000",
      "target_format": "oklch"
    },
    {
      "success": true,
      "result": "oklch(0.866 0.295 142.495)",
      "original_color": "#00ff00",
      "target_format": "oklch"
    },
    {
      "success": true,
      "result": "oklch(0.452 0.313 264.052)",
      "original_color": "#0000ff",
      "target_format": "oklch"
    },
    {
      "success": true,
      "result": "oklch(0.965 0.211 109.769)",
      "original_color": "hsl(60, 100%, 50%)",
      "target_format": "oklch"
    }
  ],
  "summary": {
    "total": 4,
    "successful": 4,
    "failed": 0
  }
}
```

## Advanced Usage

### Working with Alpha/Transparency

Colors with alpha channels are fully supported:
```json
{
  "tool": "convert_color",
  "arguments": {
    "color": "rgba(255, 0, 0, 0.5)",
    "to_format": "oklch"
  }
}
```

Response:
```json
{
  "success": true,
  "result": "oklch(0.6279 0.2576 29.2339 / 50%)"
}
```

### High Precision Conversions

For applications requiring high precision:
```json
{
  "tool": "convert_color",
  "arguments": {
    "color": "#ff6b35",
    "to_format": "oklch",
    "precision": 6
  }
}
```

### Flexible Input Parsing

The server accepts various input formats:
- CSS property format: `"color: #ff0000"`
- Space-separated values: `"0.7 0.15 30"` (interpreted as OKLCH)
- Standard CSS colors: `"red"`, `"blue"`, etc.

### Error Handling

Invalid colors return error information:
```json
{
  "tool": "convert_color",
  "arguments": {
    "color": "invalid-color",
    "to_format": "oklch"
  }
}
```

Response:
```json
{
  "success": false,
  "error": "Unable to parse color input",
  "original_color": "invalid-color",
  "target_format": "oklch"
}
```

## Color Space Information

### OKLCH vs LCH
- **OKLCH**: Perceptually uniform, no hue shift on chroma changes
- **LCH**: Based on LAB, may have hue shifts

### Gamut Support
- **sRGB**: Standard web colors
- **P3**: Apple Display P3, wider than sRGB
- **REC2020**: Ultra-wide gamut for HDR displays

### Use Cases
- **Design Systems**: Convert brand colors to OKLCH for consistent scaling
- **Accessibility**: Use lightness values for predictable contrast
- **Modern Displays**: Leverage P3/REC2020 for vibrant colors
- **Color Palettes**: Generate harmonious color schemes using OKLCH

## Integration Examples

### With Claude/ChatGPT
```
User: "Convert my brand color #3b82f6 to OKLCH format"
Assistant: [Uses convert_color tool] "Your brand color converts to oklch(0.6708 0.1704 254.0061)"
```

### With Design Tools
Use the batch conversion tool to convert entire color palettes from design systems.

### With Development Workflows
Integrate into build processes to automatically convert colors between formats for different target platforms.