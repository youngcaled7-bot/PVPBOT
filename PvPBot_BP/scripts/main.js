import { world, system } from "@minecraft/server";

let tick = 0;
const cooldown = new Map();

system.runInterval(() => {
  tick += 10;
  for (const dimId of ["minecraft:overworld", "minecraft:nether", "minecraft:the_end"]) {
    const dim = world.getDimension(dimId);
    const bots = dim.getEntities({ type: "caled:pvp_bot" });
    const players = dim.getPlayers();
    for (const bot of bots) {
      for (const player of players) {
        const dx = player.location.x - bot.location.x;
        const dy = player.location.y - bot.location.y;
        const dz = player.location.z - bot.location.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
        const last = cooldown.get(bot.id) || 0;
        if (dist < 5 && tick - last > 120) {
          cooldown.set(bot.id, tick);
          try {
            const pos = {
              x: Math.floor(player.location.x),
              y: Math.floor(player.location.y),
              z: Math.floor(player.location.z)
            };
            const block = dim.getBlock(pos);
            if (block && block.typeId === "minecraft:air") {
              block.setType("minecraft:web");
              player.sendMessage("§cBot webbed you!");
              system.runTimeout(() => {
                try {
                  const b = dim.getBlock(pos);
                  if (b && b.typeId === "minecraft:web") b.setType("minecraft:air");
                } catch(e) {}
              }, 100);
            }
          } catch(e) {}
        }
      }
    }
  }
}, 10);
