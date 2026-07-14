import { Body, Controller, Get, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { RolesGuard } from '../common/guards/roles.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateRolesDto } from './dto/update-roles.dto';
import { UsersService } from './users.service';

@ApiTags('users') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Get('me') me(@Req() req: Request & { user: { sub: string } }) { return this.users.findById(req.user.sub); }
  @Patch(':id/roles') @Roles(Role.ADMIN)
  updateRoles(@Param('id') id: string, @Body() dto: UpdateRolesDto) { return this.users.updateRoles(id, dto.roles); }
}
