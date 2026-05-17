import { AppDataSource } from "../data-source";
import { User } from "../../modules/user/user.entity";

const seed = async (): Promise<void> => {
  await AppDataSource.initialize();

  const userRepository = AppDataSource.getRepository(User);

  const existing = await userRepository.findOne({
    where: { email: "pavan@example.com" }
  });

  if (!existing) {
    await userRepository.save(
      userRepository.create({
        email: "pavan@example.com",
        firstName: "Pavan",
        lastName: "Santhosh"
      })
    );
  }

  await AppDataSource.destroy();
};

void seed().catch(async error => {
  console.error(error);
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }
  process.exit(1);
});
