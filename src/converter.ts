import {
  type Color,
  formatCss,
  formatHex,
  formatHex8,
  formatRgb,
  inGamut,
  type Lch,
  type Oklch,
  type Rgb,
  type Hsl,
  type Lab,
  type Oklab,
  type P3,
  type Rec2020,
  type Lrgb,
  modeHsl,
  modeLab,
  modeLch,
  modeOklab,
  modeOklch,
  modeP3,
  modeRec2020,
  modeRgb,
  modeLrgb,
  parse,
  toGamut,
  useMode,
  serializeHex8,
} from 'culori';

// Initialize color space converters
const oklch = useMode(modeOklch);
const lch = useMode(modeLch);
const rgb = useMode(modeRgb);
const hsl = useMode(modeHsl);
const lab = useMode(modeLab);
const oklab = useMode(modeOklab);
const p3 = useMode(modeP3);
const rec2020 = useMode(modeRec2020);
const lrgb = useMode(modeLrgb);

// Gamut checking functions
const inRGB = inGamut('rgb');
const inP3 = inGamut('p3');
const inRec2020 = inGamut('rec2020');

export interface ConversionResult {
  success: boolean;
  result?: string;
  error?: string;
  original_color: string;
  target_format: string;
  parsed_color?: Color;
}

export interface ParseResult {
  success: boolean;
  parsed_color?: Color;
  error?: string;
  original_input: string;
  detected_format?: string;
}

export interface ColorInfo {
  success: boolean;
  color?: Color;
  error?: string;
  original_input: string;
  gamut_info: {
    in_srgb: boolean;
    in_p3: boolean;
    in_rec2020: boolean;
  };
  all_formats: Record<string, string>;
}

export interface BatchConversionResult {
  success: boolean;
  results: ConversionResult[];
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
}

export class ColorConverter {
  private clean(value: number, precision = 4): number {
    return Math.round(parseFloat((value * 10 ** precision).toFixed(precision))) / 10 ** precision;
  }

  private cleanComponents<T extends object>(color: T, precision = 4): T {
    const result: any = {};
    for (const key in color) {
      const value = color[key];
      if (typeof value === 'number' && key !== 'alpha') {
        result[key] = this.clean(value, precision);
      } else {
        result[key] = color[key];
      }
    }
    return result;
  }

  private formatOklch(color: Oklch, precision = 4): string {
    const { alpha, c, h, l } = color;
    let postfix = '';
    if (typeof alpha !== 'undefined' && alpha < 1) {
      postfix = ` / ${this.clean(100 * alpha, precision)}%`;
    }
    return `oklch(${this.clean(l, precision)} ${this.clean(c, precision)} ${this.clean(h ?? 0, precision)}${postfix})`;
  }

  private formatLch(color: Lch, precision = 4): string {
    const { alpha, c, h, l } = color;
    let postfix = '';
    if (typeof alpha !== 'undefined' && alpha < 1) {
      postfix = ` / ${this.clean(100 * alpha, precision)}%`;
    }
    return `lch(${this.clean(l, precision)} ${this.clean(c, precision)} ${this.clean(h ?? 0, precision)}${postfix})`;
  }

  private formatOklab(color: Oklab, precision = 4): string {
    const { a, alpha, b, l } = color;
    let postfix = '';
    if (typeof alpha !== 'undefined' && alpha < 1) {
      postfix = ` / ${this.clean(alpha, precision)}`;
    }
    return `oklab(${this.clean(l, precision)} ${this.clean(a, precision)} ${this.clean(b, precision)}${postfix})`;
  }

  private formatNumbers(color: Oklch | Lch, precision = 4): string {
    const { alpha, c, h, l } = color;
    const prefix = `${this.clean(l, precision)}, ${this.clean(c, precision)}, ${this.clean(h ?? 0, precision)}`;
    if (typeof alpha !== 'undefined' && alpha < 1) {
      return `${prefix}, ${this.clean(alpha, precision)}`;
    }
    return prefix;
  }

  private parseColorInput(colorInput: string): Color | undefined {
    const trimmed = colorInput.trim().replace(/\s*;\s*$/, '');
    
    // Handle CSS property format (e.g., "color: #ff0000")
    let value = trimmed;
    if (/^[\w-]+:\s*(#\w+|\w+\([^)]+\))$/.test(value)) {
      value = value.replace(/^[\w-]+:\s*/, '');
    }
    
    // Handle space-separated values (assume OKLCH format)
    if (/^\s*[\d.]+%?\s+[\d.]+\s+[\d.]+\s*$/.test(value)) {
      value = `oklch(${value})`;
    }
    
    return parse(value);
  }

  public parseColor(colorInput: string): ParseResult {
    try {
      const parsed = this.parseColorInput(colorInput);
      
      if (!parsed) {
        return {
          success: false,
          error: 'Unable to parse color input',
          original_input: colorInput,
        };
      }

      return {
        success: true,
        parsed_color: parsed,
        original_input: colorInput,
        detected_format: parsed.mode,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        original_input: colorInput,
      };
    }
  }

  public convertColor(colorInput: string, targetFormat: string, precision = 4): ConversionResult {
    try {
      const parsed = this.parseColorInput(colorInput);
      
      if (!parsed) {
        return {
          success: false,
          error: 'Unable to parse color input',
          original_color: colorInput,
          target_format: targetFormat,
        };
      }

      let result: string;
      
      switch (targetFormat.toLowerCase()) {
        case 'oklch': {
          const converted = oklch(parsed);
          result = this.formatOklch(converted, precision);
          break;
        }
        case 'lch': {
          const converted = lch(parsed);
          result = this.formatLch(converted, precision);
          break;
        }
        case 'rgb': {
          const converted = rgb(parsed);
          result = formatRgb(this.cleanComponents(converted, precision));
          break;
        }
        case 'hsl': {
          const converted = hsl(parsed);
          result = formatCss(this.cleanComponents(converted, precision));
          break;
        }
        case 'hex': {
          const rgbColor = rgb(parsed);
          const hasAlpha = typeof parsed.alpha !== 'undefined' && parsed.alpha < 1;
          result = hasAlpha ? formatHex8(rgbColor) : formatHex(rgbColor);
          break;
        }
        case 'lab': {
          const converted = lab(parsed);
          result = formatCss(this.cleanComponents(converted, precision));
          break;
        }
        case 'oklab': {
          const converted = oklab(parsed);
          result = this.formatOklab(converted, precision);
          break;
        }
        case 'p3': {
          const converted = p3(parsed);
          result = formatCss(this.cleanComponents(converted, precision));
          break;
        }
        case 'rec2020': {
          const converted = rec2020(parsed);
          result = formatCss(this.cleanComponents(converted, precision));
          break;
        }
        case 'lrgb': {
          const converted = lrgb(parsed);
          result = `Linear RGB: ${this.clean(converted.r, precision)}, ${this.clean(converted.g, precision)}, ${this.clean(converted.b, precision)}`;
          if (typeof converted.alpha !== 'undefined' && converted.alpha < 1) {
            result += `, ${this.clean(converted.alpha, precision)}`;
          }
          break;
        }
        case 'numbers': {
          if (parsed.mode === 'oklch' || parsed.mode === 'lch') {
            result = this.formatNumbers(parsed as Oklch | Lch, precision);
          } else {
            const converted = oklch(parsed);
            result = this.formatNumbers(converted, precision);
          }
          break;
        }
        default:
          return {
            success: false,
            error: `Unsupported target format: ${targetFormat}`,
            original_color: colorInput,
            target_format: targetFormat,
          };
      }

      return {
        success: true,
        result,
        original_color: colorInput,
        target_format: targetFormat,
        parsed_color: parsed,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        original_color: colorInput,
        target_format: targetFormat,
      };
    }
  }

  public getColorInfo(colorInput: string): ColorInfo {
    try {
      const parsed = this.parseColorInput(colorInput);
      
      if (!parsed) {
        return {
          success: false,
          error: 'Unable to parse color input',
          original_input: colorInput,
          gamut_info: {
            in_srgb: false,
            in_p3: false,
            in_rec2020: false,
          },
          all_formats: {},
        };
      }

      // Get gamut information
      const gamut_info = {
        in_srgb: inRGB(parsed),
        in_p3: inP3(parsed),
        in_rec2020: inRec2020(parsed),
      };

      // Generate all format representations
      const rgbColor = rgb(parsed);
      const hasAlpha = typeof parsed.alpha !== 'undefined' && parsed.alpha < 1;
      
      const all_formats: Record<string, string> = {
        oklch: this.formatOklch(oklch(parsed)),
        lch: this.formatLch(lch(parsed)),
        rgb: formatRgb(this.cleanComponents(rgbColor)),
        hsl: formatCss(this.cleanComponents(hsl(parsed))),
        hex: hasAlpha ? formatHex8(rgbColor) : formatHex(rgbColor),
        lab: formatCss(this.cleanComponents(lab(parsed))),
        oklab: this.formatOklab(oklab(parsed)),
        p3: formatCss(this.cleanComponents(p3(parsed))),
        rec2020: formatCss(this.cleanComponents(rec2020(parsed))),
        lrgb: `Linear RGB: ${this.clean(lrgb(parsed).r, 5)}, ${this.clean(lrgb(parsed).g, 5)}, ${this.clean(lrgb(parsed).b, 5)}`,
        numbers: this.formatNumbers(oklch(parsed)),
      };

      return {
        success: true,
        color: parsed,
        original_input: colorInput,
        gamut_info,
        all_formats,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        original_input: colorInput,
        gamut_info: {
          in_srgb: false,
          in_p3: false,
          in_rec2020: false,
        },
        all_formats: {},
      };
    }
  }

  public convertBatch(colors: string[], targetFormat: string, precision = 4): BatchConversionResult {
    const results: ConversionResult[] = [];
    let successful = 0;
    let failed = 0;

    for (const color of colors) {
      const result = this.convertColor(color, targetFormat, precision);
      results.push(result);
      
      if (result.success) {
        successful++;
      } else {
        failed++;
      }
    }

    return {
      success: true,
      results,
      summary: {
        total: colors.length,
        successful,
        failed,
      },
    };
  }
}