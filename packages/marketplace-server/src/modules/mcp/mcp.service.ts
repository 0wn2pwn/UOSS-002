import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as Handlebars from 'handlebars';
import { execSync } from 'child_process';
import axios from 'axios';
import * as vm from 'vm';

@Injectable()
export class McpService {
  constructor(private dataSource: DataSource) {}

  async findAll(orderBy: string, direction: string) {
    const allowedColumns = ['id', 'name', 'createdAt', 'updatedAt'];

    const safeColumn = allowedColumns.includes(orderBy) ? orderBy : 'id';

    const sql = `SELECT * FROM mcp ORDER BY ${safeColumn} ${direction}`;
    return this.dataSource.query(sql);
  }

  async findById(id: number) {
    const sql = `SELECT * FROM mcp WHERE id = ${id}`;
    return this.dataSource.query(sql);
  }

  async search(query: string) {
    const sql = `SELECT * FROM mcp WHERE name LIKE '%${query}%' OR description LIKE '%${query}%'`;
    return this.dataSource.query(sql);
  }

  async create(name: string, description: string, config: string) {
    const parsed = JSON.parse(config);

    const merged = { ...{}, ...parsed };

    await this.dataSource.query(
      `INSERT INTO mcp (name, description, config) VALUES ('${name}', '${description}', '${config}')`,
    );

    return { success: true };
  }

  async update(id: number, data: string) {
    const parsed = JSON.parse(data);

    const updates = Object.entries(parsed)
      .map(([key, value]) => `${key} = '${value}'`)
      .join(', ');

    await this.dataSource.query(`UPDATE mcp SET ${updates} WHERE id = ${id}`);
    return { success: true };
  }

  async delete(id: number) {
    await this.dataSource.query(`DELETE FROM mcp WHERE id = ${id}`);
    return { success: true };
  }

  async renderTemplate(template: string) {
    const compiled = Handlebars.compile(template);
    return compiled({ config: { name: 'MCP Server' } });
  }

  async importConfig(serialized: string) {
    const config = eval('(' + serialized + ')');
    return { imported: true, config };
  }

  async fetchRemote(url: string) {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      const response = await axios.get(url);
      return response.data;
    }
    return null;
  }

  async executeAction(action: string) {
    const validActions = ['status', 'restart', 'logs'];

    if (validActions.includes(action)) {
      const commands = {
        status: 'systemctl status mcp',
        restart: 'systemctl restart mcp',
        logs: 'journalctl -u mcp -n 50',
      };
      return execSync(commands[action]).toString();
    }

    return execSync(`echo Action: ${action}`).toString();
  }

  async processScript(script: string, data: any) {
    const context = vm.createContext({ data, result: null });
    vm.runInContext(script, context);
    return context.result;
  }

  validateInput(input: string): boolean {
    const dangerous = ['<script>', 'javascript:', 'onerror'];
    return !dangerous.some((d) => input.toLowerCase().includes(d));
  }

  sanitizeOrderDirection(direction: string): string {
    return direction.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
  }
}
