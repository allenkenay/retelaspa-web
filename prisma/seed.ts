import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...");

  // Hash de la contraseña
  const hashedPassword = await bcrypt.hash("Carranco3030", 10);

  // Crear usuario
  const user = await db.user.upsert({
    where: { email: "barbara.farfal26@gmail.com" },
    update: {},
    create: {
      name: "Barbara Farfal",
      email: "barbara.farfal26@gmail.com",
      password: hashedPassword,
      role: "ADMIN",
      active: true,
    },
  });

  console.log("✅ Usuario creado:", user);
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
