#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { ColorConverter } from './converter.js';

const server = new Server(
  {
    name: 'color-converter',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const converter = new ColorConverter();

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'convert_color',
        description: 'Convert a color from one format to another (OKLCH, LCH, RGB, HSL, HEX, LAB, P3, etc.)',
        inputSchema: {
          type: 'object',
          properties: {
            color: {
              type: 'string',
              description: 'Color value to convert (e.g., "#ff0000", "rgb(255, 0, 0)", "oklch(0.7 0.15 30)")',
            },
            to_format: {
              type: 'string',
              enum: ['oklch', 'lch', 'rgb', 'hsl', 'hex', 'lab', 'oklab', 'p3', 'rec2020', 'lrgb'],
              description: 'Target color format',
            },
            precision: {
              type: 'number',
              description: 'Decimal precision for numeric values (default: 4)',
              default: 4,
            },
          },
          required: ['color', 'to_format'],
        },
      },
      {
        name: 'parse_color',
        description: 'Parse and validate a color string, returning detailed information about the color',
        inputSchema: {
          type: 'object',
          properties: {
            color: {
              type: 'string',
              description: 'Color value to parse (supports CSS colors, hex, etc.)',
            },
          },
          required: ['color'],
        },
      },
      {
        name: 'get_color_info',
        description: 'Get comprehensive information about a color including gamut, space, and all format representations',
        inputSchema: {
          type: 'object',
          properties: {
            color: {
              type: 'string',
              description: 'Color value to analyze',
            },
          },
          required: ['color'],
        },
      },
      {
        name: 'convert_batch',
        description: 'Convert multiple colors at once to a target format',
        inputSchema: {
          type: 'object',
          properties: {
            colors: {
              type: 'array',
              items: { type: 'string' },
              description: 'Array of color values to convert',
            },
            to_format: {
              type: 'string',
              enum: ['oklch', 'lch', 'rgb', 'hsl', 'hex', 'lab', 'oklab', 'p3', 'rec2020', 'lrgb'],
              description: 'Target color format for all colors',
            },
            precision: {
              type: 'number',
              description: 'Decimal precision for numeric values (default: 4)',
              default: 4,
            },
          },
          required: ['colors', 'to_format'],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'convert_color': {
        const { color, to_format, precision = 4 } = args as {
          color: string;
          to_format: string;
          precision?: number;
        };
        
        const result = converter.convertColor(color, to_format, precision);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'parse_color': {
        const { color } = args as { color: string };
        
        const result = converter.parseColor(color);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'get_color_info': {
        const { color } = args as { color: string };
        
        const result = converter.getColorInfo(color);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'convert_batch': {
        const { colors, to_format, precision = 4 } = args as {
          colors: string[];
          to_format: string;
          precision?: number;
        };
        
        const result = converter.convertBatch(colors, to_format, precision);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Color Converter MCP server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});