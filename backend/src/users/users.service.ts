import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepo: Repository<Role>,
  ) {}

  async findAllSanitized() {
    const users = await this.usersRepo.find({
      relations: ['role'],
      order: { id: 'ASC' },
    });
    return users.map((u) => ({
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      telefono: u.telefono,
      passwordStrength: u.passwordStrength,
      role: u.role?.name || 'cliente',
      activo: u.activo,
      enLinea: u.enLinea,
      ultimoIngreso: u.ultimoIngreso,
      ultimaSalida: u.ultimaSalida,
      failedLoginAttempts: u.failedLoginAttempts,
      lockedUntil: u.lockedUntil,
      createdAt: u.createdAt,
    }));
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepo.findOne({
      where: { email: email.toLowerCase().trim() },
      relations: ['role'],
    });
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepo.findOne({
      where: { id },
      relations: ['role'],
    });
  }

  async findRoleByName(name: string): Promise<Role | null> {
    return this.rolesRepo.findOne({ where: { name } });
  }
}
