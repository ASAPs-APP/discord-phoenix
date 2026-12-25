require('dotenv').config();
const fs = require('fs');
const http = require('http');
const path = require('path');
const {
  Client,
  GatewayIntentBits,
  Partials,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
  ChannelType,
  ActivityType
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = (process.env.GUILD_ID || '').trim();
const UPDATE_CHANNEL_ID = (process.env.UPDATE_CHANNEL_ID || '').trim();
const WELCOME_CHANNEL_ID = (process.env.WELCOME_CHANNEL_ID || '').trim();
const TICKET_CATEGORY_ID = (process.env.TICKET_CATEGORY_ID || '').trim();
const SUPPORT_ROLE_ID = (process.env.SUPPORT_ROLE_ID || '').trim();

const SITE_URL = 'https://asaps-app.github.io/discord-phoenix/';
const VERSION_URL = 'https://github.com/ASAPs-APP/discord-phoenix/releases/latest/download/version.json';
const SETUP1_URL = 'https://github.com/ASAPs-APP/discord-phoenix/releases/latest/download/DiscordPhoenixSetup.exe';
const SETUP2_URL = 'https://github.com/ASAPs-APP/discord-phoenix/releases/latest/download/DiscordPhoenix2Setup.exe';
const STATE_FILE = path.join(__dirname, '.last-release.json');
const BRAND_COLOR = 0x5865f2;

if (!TOKEN || !CLIENT_ID) {
  console.error('[ASAPs Bot] Missing DISCORD_TOKEN or CLIENT_ID in .env');
  process.exit(1);
}

const intents = [GatewayIntentBits.Guilds];
if (WELCOME_CHANNEL_ID) intents.push(GatewayIntentBits.GuildMembers);

const client = new Client({
  intents,
  partials: [Partials.Channel]
});

// Parse BUTTON_ROLES env: "Label|Emoji|RoleID,..."
function parseButtonRoles() {
  const raw = (process.env.BUTTON_ROLES || '').trim();
  if (!raw) return [];
  return raw.split(',').map(entry => {
    const parts = entry.split('|').map(s => s.trim());
    if (parts.length < 3 || !parts[2]) return null;
    return { label: parts[0], emoji: parts[1], roleId: parts[2] };
  }).filter(Boolean).slice(0, 5);
}

async function fetchReleaseInfo() {
  const res = await fetch(VERSION_URL, { headers: { 'User-Agent': 'ASAPs-Discord-Bot/1.0' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return await res.json();
}

function buildDownloadComponents() {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel('Download').setStyle(ButtonStyle.Link).setURL(SETUP1_URL).setEmoji('⬇️'),
      new ButtonBuilder().setLabel('Download 2').setStyle(ButtonStyle.Link).setURL(SETUP2_URL).setEmoji('⬇️'),
      new ButtonBuilder().setLabel('Website').setStyle(ButtonStyle.Link).setURL(SITE_URL).setEmoji('🌐')
    )
  ];
}

// Slash Command Definitions
const commands = [
  new SlashCommandBuilder()
    .setName('download')
    .setDescription('Get the latest Discord Phoenix & ASAPs Launcher download links'),
  new SlashCommandBuilder()
    .setName('version')
    .setDescription('Check the latest Discord Phoenix and ASAPs Launcher versions'),
  new SlashCommandBuilder()
    .setName('status')
    .setDescription('Check ASAPs Bot & Cloud release status'),
  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all available ASAPs Bot commands'),
  new SlashCommandBuilder()
    .setName('setup-roles')
    .setDescription('Post an interactive self-assign Button Role panel (Admin only)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder()
    .setName('setup-ticket')
    .setDescription('Post an interactive Support Ticket panel (Admin only)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
].map(c => c.toJSON());

async function registerCommands() {
  const rest = new REST({ version: '10' }).setToken(TOKEN);
  if (GUILD_ID) {
    await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands });
    console.log('[ASAPs Bot] Registered slash commands to guild ' + GUILD_ID);
  } else {
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    console.log('[ASAPs Bot] Registered global slash commands');
  }
}

// Automatic Release Notifier (polls every 5 minutes)
async function checkForReleaseUpdate() {
  if (!UPDATE_CHANNEL_ID) return;
  try {
    const info = await fetchReleaseInfo();
    const key = `${info.version || ''}|${info.launcher_version || ''}`;
    let prevKey = '';
    try {
      if (fs.existsSync(STATE_FILE)) {
        prevKey = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')).key || '';
      }
    } catch {}

    if (!prevKey) {
      fs.writeFileSync(STATE_FILE, JSON.stringify({ key, updatedAt: new Date().toISOString() }, null, 2));
      return;
    }

    if (key !== prevKey) {
      fs.writeFileSync(STATE_FILE, JSON.stringify({ key, updatedAt: new Date().toISOString() }, null, 2));
      const channel = await client.channels.fetch(UPDATE_CHANNEL_ID).catch(() => null);
      if (!channel || !channel.isTextBased()) return;

      const embed = new EmbedBuilder()
        .setColor(BRAND_COLOR)
        .setTitle('New Discord Phoenix Update Available')
        .setDescription('A new build has been published to ASAPs Cloud. Existing installations will auto-update on next launch.')
        .addFields(
          { name: 'Discord Phoenix', value: `\`v${info.version || 'latest'}\``, inline: true },
          { name: 'ASAPs Launcher', value: `\`v${info.launcher_version || 'latest'}\``, inline: true }
        )
        .setFooter({ text: 'ASAPs · Auto-Update Notifier' })
        .setTimestamp();

      await channel.send({ embeds: [embed], components: buildDownloadComponents() });
      console.log('[ASAPs Bot] Posted release update:', key);
    }
  } catch (err) {
    console.warn('[ASAPs Bot] Release check skipped:', err.message);
  }
}

client.once('ready', async () => {
  console.log(`[ASAPs Bot] Logged in as ${client.user.tag}`);
  client.user.setPresence({
    activities: [{ name: 'Discord Phoenix · /download', type: ActivityType.Watching }],
    status: 'online'
  });

  try {
    await registerCommands();
  } catch (err) {
    console.error('[ASAPs Bot] Failed to register commands:', err);
  }

  checkForReleaseUpdate();
  setInterval(checkForReleaseUpdate, 5 * 60 * 1000);
});

// Welcome New Members
client.on('guildMemberAdd', async member => {
  if (!WELCOME_CHANNEL_ID) return;
  try {
    const channel = await member.guild.channels.fetch(WELCOME_CHANNEL_ID).catch(() => null);
    if (!channel || !channel.isTextBased()) return;

    const embed = new EmbedBuilder()
      .setColor(BRAND_COLOR)
      .setTitle(`Welcome to ${member.guild.name}`)
      .setDescription(`Hey ${member}, welcome! Use \`/download\` anytime to grab the latest **Discord Phoenix** installer.`)
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .setFooter({ text: `Member #${member.guild.memberCount} · ASAPs` })
      .setTimestamp();

    await channel.send({ embeds: [embed] });
  } catch (err) {
    console.warn('[ASAPs Bot] Welcome error:', err.message);
  }
});

// Slash Commands & Interactive Buttons
client.on('interactionCreate', async interaction => {
  try {
    if (interaction.isChatInputCommand()) {
      const { commandName } = interaction;

      if (commandName === 'download') {
        await interaction.deferReply();
        let verLine = 'Windows 10 / 11 (x64) · Auto-Update';
        try {
          const info = await fetchReleaseInfo();
          verLine = `Discord Phoenix \`v${info.version}\` · Launcher \`v${info.launcher_version}\``;
        } catch {}

        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle('Discord Phoenix — Official Download')
          .setDescription(`${verLine}\n\nClick a button below to download the installer or open the download page.`)
          .setFooter({ text: 'ASAPs · Independent Windows Build' })
          .setTimestamp();

        return interaction.editReply({ embeds: [embed], components: buildDownloadComponents() });
      }

      if (commandName === 'version') {
        await interaction.deferReply();
        const info = await fetchReleaseInfo();
        const shortSha = info.sha256 ? `${info.sha256.slice(0, 16)}...` : 'N/A';
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle('Latest ASAPs Release')
          .addFields(
            { name: 'Discord Phoenix', value: `\`v${info.version || 'unknown'}\``, inline: true },
            { name: 'ASAPs Launcher', value: `\`v${info.launcher_version || 'unknown'}\``, inline: true },
            { name: 'SHA-256', value: `\`${shortSha}\``, inline: false }
          )
          .setFooter({ text: 'ASAPs Cloud' })
          .setTimestamp();

        return interaction.editReply({ embeds: [embed] });
      }

      if (commandName === 'status') {
        const upSec = Math.floor(process.uptime());
        const hrs = Math.floor(upSec / 3600);
        const mins = Math.floor((upSec % 3600) / 60);
        const embed = new EmbedBuilder()
          .setColor(0x4ade80)
          .setTitle('ASAPs Bot Status')
          .addFields(
            { name: 'Status', value: '🟢 Online', inline: true },
            { name: 'Ping', value: `\`${client.ws.ping} ms\``, inline: true },
            { name: 'Uptime', value: `\`${hrs}h ${mins}m\``, inline: true },
            { name: 'Servers', value: `\`${client.guilds.cache.size}\``, inline: true }
          )
          .setFooter({ text: 'ASAPs · Discord Bot' })
          .setTimestamp();

        return interaction.reply({ embeds: [embed] });
      }

      if (commandName === 'help') {
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle('ASAPs Bot Commands')
          .setDescription([
            '`/download` — Get Discord Phoenix installer links',
            '`/version` — Check latest Discord Phoenix & Launcher versions',
            '`/status` — View bot latency, uptime & server count',
            '`/setup-roles` — Post a self-assign Button Role panel *(Admin)*',
            '`/setup-ticket` — Post a Support Ticket panel *(Admin)*'
          ].join('\n'))
          .setFooter({ text: 'ASAPs · Discord Bot' });

        return interaction.reply({ embeds: [embed], ephemeral: true });
      }

      if (commandName === 'setup-roles') {
        const roles = parseButtonRoles();
        if (roles.length === 0) {
          return interaction.reply({
            content: 'No `BUTTON_ROLES` configured in `.env`. Format: `Label|Emoji|RoleID`',
            ephemeral: true
          });
        }
        const row = new ActionRowBuilder();
        for (const r of roles) {
          const btn = new ButtonBuilder()
            .setCustomId(`role:${r.roleId}`)
            .setLabel(r.label)
            .setStyle(ButtonStyle.Secondary);
          if (r.emoji) btn.setEmoji(r.emoji);
          row.addComponents(btn);
        }
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle('Select Your Roles')
          .setDescription('Click a button below to add or remove a role.')
          .setFooter({ text: 'ASAPs · Role Manager' });

        await interaction.channel.send({ embeds: [embed], components: [row] });
        return interaction.reply({ content: 'Role panel posted.', ephemeral: true });
      }

      if (commandName === 'setup-ticket') {
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('ticket:open')
            .setLabel('Open Support Ticket')
            .setEmoji('🎫')
            .setStyle(ButtonStyle.Primary)
        );
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle('ASAPs Support')
          .setDescription('Need help with Discord Phoenix, ASAPs Launcher, or updates?\nClick the button below to open a private ticket channel.')
          .setFooter({ text: 'ASAPs · Support Ticket System' });

        await interaction.channel.send({ embeds: [embed], components: [row] });
        return interaction.reply({ content: 'Ticket panel posted.', ephemeral: true });
      }
    }

    // Button Interactions (Roles & Tickets)
    if (interaction.isButton()) {
      const id = interaction.customId;

      if (id.startsWith('role:')) {
        const roleId = id.slice(5);
        const member = interaction.member;
        if (!member || !member.roles) return;
        const hasRole = member.roles.cache.has(roleId);
        if (hasRole) {
          await member.roles.remove(roleId);
          return interaction.reply({ content: `Removed role <@&${roleId}>.`, ephemeral: true });
        } else {
          await member.roles.add(roleId);
          return interaction.reply({ content: `Added role <@&${roleId}>.`, ephemeral: true });
        }
      }

      if (id === 'ticket:open') {
        const safeName = `ticket-${interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16) || interaction.user.id.slice(-4)}`;
        const existing = interaction.guild.channels.cache.find(c => c.name === safeName);
        if (existing) {
          return interaction.reply({ content: `You already have an open ticket: ${existing}`, ephemeral: true });
        }

        const perms = [
          { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
          {
            id: interaction.user.id,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
          }
        ];
        if (SUPPORT_ROLE_ID) {
          perms.push({
            id: SUPPORT_ROLE_ID,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
          });
        }

        const ch = await interaction.guild.channels.create({
          name: safeName,
          type: ChannelType.GuildText,
          parent: TICKET_CATEGORY_ID || undefined,
          permissionOverwrites: perms
        });

        const closeRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('ticket:close')
            .setLabel('Close Ticket')
            .setEmoji('🔒')
            .setStyle(ButtonStyle.Danger)
        );
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle('Support Ticket Opened')
          .setDescription(`Hello ${interaction.user}! Please describe your issue and our team will assist you shortly.`)
          .setFooter({ text: 'ASAPs · Support' })
          .setTimestamp();

        await ch.send({ content: SUPPORT_ROLE_ID ? `<@&${SUPPORT_ROLE_ID}>` : undefined, embeds: [embed], components: [closeRow] });
        return interaction.reply({ content: `Ticket created: ${ch}`, ephemeral: true });
      }

      if (id === 'ticket:close') {
        await interaction.reply({ content: 'Closing ticket in 3 seconds...' });
        setTimeout(() => {
          interaction.channel.delete().catch(() => {});
        }, 3000);
      }
    }
  } catch (err) {
    console.error('[ASAPs Bot] Interaction error:', err);
    if (!interaction.replied && !interaction.deferred) {
      interaction.reply({ content: 'Something went wrong. Please try again.', ephemeral: true }).catch(() => {});
    }
  }
});

// Optional lightweight HTTP healthcheck for cloud hosts (Render / Koyeb / Railway / Fly.io)
if (process.env.PORT) {
  http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ASAPs Discord Bot is online');
  }).listen(Number(process.env.PORT), () => {
    console.log('[ASAPs Bot] Healthcheck listening on port ' + process.env.PORT);
  });
}

client.login(TOKEN);
