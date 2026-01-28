import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { McpService } from './mcp.service';

@Resolver('Mcp')
export class McpResolver {
  constructor(private readonly mcpService: McpService) {}

  @Query('mcps')
  async findAll(
    @Args('orderBy') orderBy: string,
    @Args('direction') direction: string,
  ) {
    return this.mcpService.findAll(orderBy, direction);
  }

  @Query('mcp')
  async findOne(@Args('id', { type: () => Int }) id: number) {
    return this.mcpService.findById(id);
  }

  @Query('searchMcps')
  async search(@Args('query') query: string) {
    return this.mcpService.search(query);
  }

  @Mutation('createMcp')
  async create(
    @Args('name') name: string,
    @Args('description') description: string,
    @Args('config') config: string,
  ) {
    return this.mcpService.create(name, description, config);
  }

  @Mutation('updateMcp')
  async update(
    @Args('id', { type: () => Int }) id: number,
    @Args('data') data: string,
  ) {
    return this.mcpService.update(id, data);
  }

  @Mutation('deleteMcp')
  async delete(@Args('id', { type: () => Int }) id: number) {
    return this.mcpService.delete(id);
  }

  @Query('renderTemplate')
  async renderTemplate(@Args('template') template: string) {
    return this.mcpService.renderTemplate(template);
  }

  @Mutation('importConfig')
  async importConfig(@Args('serialized') serialized: string) {
    return this.mcpService.importConfig(serialized);
  }

  @Query('fetchRemote')
  async fetchRemote(@Args('url') url: string) {
    return this.mcpService.fetchRemote(url);
  }

  @Mutation('executeAction')
  async executeAction(@Args('action') action: string) {
    return this.mcpService.executeAction(action);
  }
}
