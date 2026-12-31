require('dotenv').config();
const crypto = require('crypto');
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
  ActivityType,
  AttachmentBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = (process.env.GUILD_ID || '').trim();
const DASHBOARD_KEY = (process.env.DASHBOARD_KEY || '').trim();

const SITE_URL = 'https://asaps.pages.dev/';
const BANNER_BASE = 'https://asaps.pages.dev/banners';
const BANNERS = {
  welcome: `${BANNER_BASE}/welcome-promo.jpg?v=3`,
  goodbye: `${BANNER_BASE}/goodbye-promo.jpg?v=3`,
  verify: `${BANNER_BASE}/verify-promo.jpg?v=7`,
  download: `${BANNER_BASE}/discord-phoenix-promo.jpg?v=7`,
  announce: `${BANNER_BASE}/discord-phoenix-promo.jpg?v=7`,
  roles: `${BANNER_BASE}/roles-promo.jpg?v=3`,
  ticket: `${BANNER_BASE}/ticket-promo.jpg?v=3`
};
const VERSION_URL = 'https://github.com/ASAPs-APP/discord-phoenix/releases/latest/download/version.json';
const SETUP1_URL = 'https://github.com/ASAPs-APP/discord-phoenix/releases/latest/download/DiscordPhoenixSetup.exe';
const SETUP2_URL = 'https://github.com/ASAPs-APP/discord-phoenix/releases/latest/download/DiscordPhoenix2Setup.exe';
const STATE_FILE = path.join(__dirname, '.last-release.json');
const CONFIG_FILE = path.join(__dirname, '.bot-config.json');
const STATS_FILE = path.join(__dirname, '.launcher-stats.json');
const BRAND_COLOR = 0x5865f2;

const ALLOWED_ORIGINS = new Set([
  'https://asaps-app.github.io',
  'https://asaps.pages.dev',
  'https://asapsapp.pages.dev',
  'https://asaps.is-a.dev',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
]);

if (!TOKEN || !CLIENT_ID) {
  console.error('[ASAPs Bot] Missing DISCORD_TOKEN or CLIENT_ID in environment');
  process.exit(1);
}

// Live mutable config (seeded from env with persistent server defaults, overridable via dashboard)
let botConfig = {
  updateChannelId: (process.env.UPDATE_CHANNEL_ID || '1585838645787758642').trim(),
  downloadPanelEnabled: true,
  downloadPanelChannelId: (process.env.DOWNLOAD_PANEL_CHANNEL_ID || '1261392263750357032').trim(),
  downloadPanelMessageId: (process.env.DOWNLOAD_PANEL_MESSAGE_ID || '1586207670745174168').trim(),
  downloadPanelTitle: 'Discord Phoenix — Official Download',
  rolesPanelChannelId: '',
  rolesPanelMessageId: '',
  verifyPanelChannelId: '',
  verifyPanelMessageId: '',
  ticketPanelChannelId: '',
  ticketPanelMessageId: '',
  welcomeEnabled: true,
  welcomeChannelId: (process.env.WELCOME_CHANNEL_ID || '1583811488878035115').trim(),
  welcomeTitle: 'Welcome to {server}!',
  welcomeMessage: 'Hey {user}, welcome to **{server}**!\nYou are member **#{memberCount}** — glad to have you with us.',
  welcomeColor: '#94A3B8',
  welcomeImageUrl: BANNERS.welcome,
  welcomeImageData: '',
  welcomeImageName: '',
  welcomeAutoRoleId: '',
  welcomeAutoRoleIds: {},
  goodbyeEnabled: true,
  goodbyeChannelId: (process.env.GOODBYE_CHANNEL_ID || '1583811422209712178').trim(),
  goodbyeTitle: 'Goodbye from {server}',
  goodbyeMessage: '**{username}** has left **{server}**.\nThank you for being part of our community — we now have **{memberCount}** members.',
  goodbyeColor: '#94A3B8',
  goodbyeImageUrl: BANNERS.goodbye,
  goodbyeImageData: '',
  goodbyeImageName: '',
  ticketCategoryId: (process.env.TICKET_CATEGORY_ID || '').trim(),
  supportRoleId: (process.env.SUPPORT_ROLE_ID || '').trim(),
  presenceText: 'Discord Phoenix · /download',
  presenceType: 'Watching',
  presenceStatus: 'dnd'
};

try {
  if (fs.existsSync(CONFIG_FILE)) {
    const saved = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    if (saved.welcomeImageUrl && /\/banners\/welcome-banner\.(png|gif)/i.test(saved.welcomeImageUrl)) {
      saved.welcomeImageUrl = BANNERS.welcome;
    }
    botConfig = Object.assign(botConfig, saved);
  }
} catch {}

function saveConfig() {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(botConfig, null, 2));
  } catch {}
}

// Anonymous Launcher Device Counter (stores hashed device IDs + timestamps only — zero PII)
let launcherDevices = {};
try {
  if (fs.existsSync(STATS_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      launcherDevices = parsed;
    }
  }
} catch {}

let statsSaveTimer = null;
function scheduleSaveStats() {
  if (statsSaveTimer) return;
  statsSaveTimer = setTimeout(() => {
    statsSaveTimer = null;
    try { fs.writeFileSync(STATS_FILE, JSON.stringify(launcherDevices)); } catch {}
  }, 5000);
}

function getLauncherStats() {
  const now = Date.now();
  const entries = Object.values(launcherDevices);
  let active24h = 0;
  let onlineNow = 0;
  let phoenix1 = 0;
  let phoenix2 = 0;
  for (const d of entries) {
    if (!d || typeof d.lastSeen !== 'number') continue;
    const age = now - d.lastSeen;
    if (age <= 24 * 60 * 60 * 1000) active24h++;
    if (age <= 15 * 60 * 1000) onlineNow++;
    if (d.app === 'phoenix2') phoenix2++;
    else phoenix1++;
  }
  return {
    totalDevices: entries.length,
    active24h,
    onlineNow,
    phoenix1,
    phoenix2
  };
}

let welcomeIntentActive = true;

function createDiscordClient(withMembersIntent) {
  const intents = [GatewayIntentBits.Guilds];
  if (withMembersIntent) intents.push(GatewayIntentBits.GuildMembers);
  return new Client({
    intents,
    partials: [Partials.Channel]
  });
}

let client = createDiscordClient(true);

let cachedRelease = null;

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
  const res = await fetch(VERSION_URL, { headers: { 'User-Agent': 'ASAPs-Discord-Bot/1.1' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  cachedRelease = data;
  return data;
}

function buildDownloadComponents() {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel('Website').setStyle(ButtonStyle.Link).setURL(SITE_URL).setEmoji('🌐')
    )
  ];
}

function applyPresence() {
  if (!client.user) return;
  const typeMap = {
    Playing: ActivityType.Playing,
    Watching: ActivityType.Watching,
    Listening: ActivityType.Listening,
    Competing: ActivityType.Competing
  };
  const actType = typeMap[botConfig.presenceType] ?? ActivityType.Watching;
  const status = ['online', 'idle', 'dnd', 'invisible'].includes(botConfig.presenceStatus)
    ? botConfig.presenceStatus
    : 'online';
  client.user.setPresence({
    activities: botConfig.presenceText ? [{ name: botConfig.presenceText, type: actType }] : [],
    status
  });
}

// Slash Command Definitions (still supported alongside the Web Dashboard)
const commands = [
  new SlashCommandBuilder().setName('download').setDescription('Get the latest Discord Phoenix & ASAPs Launcher download links'),
  new SlashCommandBuilder().setName('version').setDescription('Check the latest Discord Phoenix and ASAPs Launcher versions'),
  new SlashCommandBuilder().setName('status').setDescription('Check ASAPs Bot & Cloud release status'),
  new SlashCommandBuilder().setName('help').setDescription('Show all available ASAPs Bot commands'),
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

async function upsertPanelMessage(ch, existingChannelId, existingMessageId, payload) {
  if (existingMessageId && existingChannelId === ch.id) {
    try {
      const oldMsg = await ch.messages.fetch(existingMessageId).catch(() => null);
      if (oldMsg) {
        await oldMsg.edit(payload);
        return oldMsg.id;
      }
    } catch {}
  }
  const sent = await ch.send(payload);
  return sent.id;
}

function buildEmbedImageFiles(imageData, imageUrl, defaultName) {
  const files = [];
  const safeName = String(defaultName || 'banner.png').replace(/[^a-zA-Z0-9._-]/g, '_') || 'banner.png';
  const buf = decodeSafeImageData(imageData);
  if (buf) {
    files.push(new AttachmentBuilder(buf, { name: safeName }));
    return { files, embedImage: `attachment://${safeName}` };
  }
  if (imageUrl && isSafeImageUrl(imageUrl)) {
    return { files, embedImage: imageUrl };
  }
  return { files, embedImage: null };
}

async function refreshDownloadPanelMessage(info) {
  if (!botConfig.downloadPanelChannelId || !botConfig.downloadPanelMessageId) return;
  try {
    const ch = await client.channels.fetch(botConfig.downloadPanelChannelId).catch(() => null);
    if (!ch || !ch.isTextBased()) return;
    const msg = await ch.messages.fetch(botConfig.downloadPanelMessageId).catch(() => null);
    if (!msg) return;
    const verLine = info
      ? `Discord Phoenix \`v${info.version || 'latest'}\` · Launcher \`v${info.launcher_version || 'latest'}\``
      : 'Windows 10 / 11 (x64) · Auto-Update';
    const embed = new EmbedBuilder()
      .setColor(BRAND_COLOR)
      .setTitle(botConfig.downloadPanelTitle || 'Discord Phoenix — Official Download')
      .setDescription(`${verLine}\n\nClick the button below to visit the official website.`)
      .setImage(BANNERS.download)
      .setFooter({ text: 'ASAPs · Official Download (Auto-Updated)' })
      .setTimestamp();
    await msg.edit({ embeds: [embed], components: buildDownloadComponents() });
    console.log('[ASAPs Bot] Auto-updated Download Panel message in-place');
  } catch (err) {
    console.warn('[ASAPs Bot] Download panel auto-edit skipped:', err.message);
  }
}

async function checkForReleaseUpdate(forceSend = false) {
  if (!botConfig.updateChannelId && !botConfig.downloadPanelMessageId) return { sent: false, reason: 'No update channel set' };
  try {
    const info = await fetchReleaseInfo();
    const shortSha = info.sha256 ? String(info.sha256).slice(0, 12) : '';
    const key = `${info.version || ''}|${info.launcher_version || ''}|${shortSha}`;
    let prevKey = '';
    try {
      if (fs.existsSync(STATE_FILE)) {
        prevKey = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')).key || '';
      }
    } catch {}

    if (!forceSend && !prevKey) {
      fs.writeFileSync(STATE_FILE, JSON.stringify({ key, updatedAt: new Date().toISOString() }, null, 2));
      await refreshDownloadPanelMessage(info);
      return { sent: false, reason: 'Baseline saved' };
    }

    if (forceSend || key !== prevKey) {
      fs.writeFileSync(STATE_FILE, JSON.stringify({ key, updatedAt: new Date().toISOString() }, null, 2));
      await refreshDownloadPanelMessage(info);
      if (!botConfig.updateChannelId) return { sent: false, reason: 'Download panel refreshed' };
      const channel = await client.channels.fetch(botConfig.updateChannelId).catch(() => null);
      if (!channel || !channel.isTextBased()) return { sent: false, reason: 'Channel not found' };

      const notes = info.notes ? `\n\n${String(info.notes).slice(0, 1500)}` : '';
      const embed = new EmbedBuilder()
        .setColor(BRAND_COLOR)
        .setTitle('New Discord Phoenix Update Available')
        .setDescription(`A new build has been published to ASAPs Cloud. Existing installations will auto-update on next launch.${notes}`)
        .addFields(
          { name: 'Discord Phoenix', value: `\`v${info.version || 'latest'}\``, inline: true },
          { name: 'ASAPs Launcher', value: `\`v${info.launcher_version || 'latest'}\``, inline: true },
          ...(shortSha ? [{ name: 'Package SHA-256', value: `\`${shortSha}...\``, inline: false }] : [])
        )
        .setImage(BANNERS.download)
        .setFooter({ text: 'ASAPs · Auto-Update Notifier' })
        .setTimestamp();

      await channel.send({ embeds: [embed], components: buildDownloadComponents() });
      console.log('[ASAPs Bot] Posted release update:', key);
      return { sent: true, info };
    }
    return { sent: false, reason: 'Already up to date' };
  } catch (err) {
    console.warn('[ASAPs Bot] Release check skipped:', err.message);
    return { sent: false, reason: err.message };
  }
}

function buildWelcomePayload(user, guild) {
  const vars = {
    '{user}': `${user}`,
    '{username}': user.username || 'Member',
    '{server}': guild ? guild.name : 'Server',
    '{memberCount}': String(guild ? guild.memberCount : 1)
  };
  const applyVars = str => Object.entries(vars).reduce((acc, [k, v]) => acc.split(k).join(v), String(str || ''));
  let color = BRAND_COLOR;
  if (typeof botConfig.welcomeColor === 'string' && /^#?[0-9a-fA-F]{6}$/.test(botConfig.welcomeColor.trim())) {
    color = parseInt(botConfig.welcomeColor.trim().replace('#', ''), 16);
  }
  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(applyVars(botConfig.welcomeTitle || 'Welcome to {server}!').slice(0, 250))
    .setDescription(applyVars(botConfig.welcomeMessage || 'Hey {user}, welcome!').slice(0, 3500))
    .setThumbnail(user.displayAvatarURL({ size: 256 }))
    .setFooter({ text: `Member #${guild ? guild.memberCount : 1} · ASAPs` })
    .setTimestamp();

  const files = [];
  const welBuf = decodeSafeImageData(botConfig.welcomeImageData);
  if (welBuf) {
    const fname = String(botConfig.welcomeImageName || 'welcome.png').replace(/[^a-zA-Z0-9._-]/g, '_') || 'welcome.png';
    files.push(new AttachmentBuilder(welBuf, { name: fname }));
    embed.setImage(`attachment://${fname}`);
  } else if (botConfig.welcomeImageUrl && isSafeImageUrl(botConfig.welcomeImageUrl)) {
    embed.setImage(botConfig.welcomeImageUrl);
  }
  return { content: `${user}`, embeds: [embed], files, allowedMentions: { users: user && user.id ? [user.id] : [], parse: [] } };
}

function buildGoodbyePayload(user, guild) {
  const vars = {
    '{user}': user ? (user.tag || user.username || 'Member') : 'Member',
    '{username}': user ? (user.username || 'Member') : 'Member',
    '{server}': guild ? guild.name : 'Server',
    '{memberCount}': String(guild ? guild.memberCount : 0)
  };
  const applyVars = str => Object.entries(vars).reduce((acc, [k, v]) => acc.split(k).join(v), String(str || ''));
  let color = 0x94a3b8;
  if (typeof botConfig.goodbyeColor === 'string' && /^#?[0-9a-fA-F]{6}$/.test(botConfig.goodbyeColor.trim())) {
    color = parseInt(botConfig.goodbyeColor.trim().replace('#', ''), 16);
  }
  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(applyVars(botConfig.goodbyeTitle || 'Goodbye from {server}').slice(0, 250))
    .setDescription(applyVars(botConfig.goodbyeMessage || '**{username}** has left the server.').slice(0, 3500))
    .setFooter({ text: `Members: ${guild ? guild.memberCount : 0} · ASAPs` })
    .setTimestamp();

  if (user && typeof user.displayAvatarURL === 'function') {
    embed.setThumbnail(user.displayAvatarURL({ size: 256 }));
  }

  const files = [];
  const byeBuf = decodeSafeImageData(botConfig.goodbyeImageData);
  if (byeBuf) {
    const fname = String(botConfig.goodbyeImageName || 'goodbye.png').replace(/[^a-zA-Z0-9._-]/g, '_') || 'goodbye.png';
    files.push(new AttachmentBuilder(byeBuf, { name: fname }));
    embed.setImage(`attachment://${fname}`);
  } else if (botConfig.goodbyeImageUrl && isSafeImageUrl(botConfig.goodbyeImageUrl)) {
    embed.setImage(botConfig.goodbyeImageUrl);
  }
  return { embeds: [embed], files, allowedMentions: { parse: [] } };
}

function attachClientListeners(c) {
  c.on('error', err => {
    console.warn('[ASAPs Bot] Client error:', err && err.message ? err.message : err);
  });

  c.on('debug', info => {
    const clean = sanitizeErr(info);
    if (clean.length > 0) {
      lastDebug.push(clean);
      if (lastDebug.length > 10) lastDebug.shift();
    }
  });

  c.once('ready', async () => {
    loginState = 'connected';
    lastLoginError = null;
    console.log(`[ASAPs Bot] Logged in as ${c.user.tag} (welcomeIntent=${welcomeIntentActive})`);
    applyPresence();
    try {
      await registerCommands();
    } catch (err) {
      console.error('[ASAPs Bot] Failed to register commands:', err);
    }
    fetchReleaseInfo().catch(() => {});
    checkForReleaseUpdate(false);
    if (!global.__updateIntervalStarted) {
      global.__updateIntervalStarted = true;
      setInterval(() => checkForReleaseUpdate(false), 5 * 60 * 1000);
    }
  });

  // Welcome New Members + Optional Auto-Role
  c.on('guildMemberAdd', async member => {
    try {
      const roleId = botConfig.welcomeAutoRoleIds?.[member.guild.id]
        || botConfig.welcomeAutoRoleId;
      if (roleId && member.guild.roles.cache.has(roleId)) {
        const role = member.guild.roles.cache.get(roleId);
        if (role && !role.managed && role.id !== member.guild.id && !roleIsElevated(role)) {
          await member.roles.add(role).catch(() => {});
        }
      }
      if (!botConfig.welcomeEnabled || !botConfig.welcomeChannelId) return;
      const channel = await member.guild.channels.fetch(botConfig.welcomeChannelId).catch(() => null);
      if (!channel || !channel.isTextBased()) return;
      await channel.send(buildWelcomePayload(member.user, member.guild));
    } catch (err) {
      console.warn('[ASAPs Bot] Welcome error:', err.message);
    }
  });

  // Goodbye Leaving Members
  c.on('guildMemberRemove', async member => {
    try {
      if (!botConfig.goodbyeEnabled || !botConfig.goodbyeChannelId) return;
      const channel = await member.guild.channels.fetch(botConfig.goodbyeChannelId).catch(() => null);
      if (!channel || !channel.isTextBased()) return;
      await channel.send(buildGoodbyePayload(member.user, member.guild));
    } catch (err) {
      console.warn('[ASAPs Bot] Goodbye error:', err.message);
    }
  });

  // Slash Commands & Interactive Buttons
  c.on('interactionCreate', async interaction => {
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
          .setDescription(`${verLine}\n\nClick the button below to visit the official website.`)
          .setImage(BANNERS.download)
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
        const st = getLauncherStats();
        const embed = new EmbedBuilder()
          .setColor(0x4ade80)
          .setTitle('ASAPs Bot Status')
          .addFields(
            { name: 'Status', value: '🟢 Online', inline: true },
            { name: 'Ping', value: `\`${client.ws.ping} ms\``, inline: true },
            { name: 'Uptime', value: `\`${hrs}h ${mins}m\``, inline: true },
            { name: 'Servers', value: `\`${client.guilds.cache.size}\``, inline: true },
            { name: 'Launcher PCs', value: `\`${st.totalDevices}\` total · \`${st.active24h}\` 24h · \`${st.onlineNow}\` now`, inline: false }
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
          return interaction.reply({ content: 'Use the ASAPs Web Dashboard to post custom Button Roles without editing .env!', ephemeral: true });
        }
        const row = new ActionRowBuilder();
        for (const r of roles) {
          const btn = new ButtonBuilder().setCustomId(`role:${r.roleId}`).setLabel(r.label).setStyle(ButtonStyle.Secondary);
          if (r.emoji) btn.setEmoji(r.emoji);
          row.addComponents(btn);
        }
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle('Select Your Roles')
          .setDescription('Click a button below to add or remove a role.')
          .setImage(BANNERS.roles)
          .setFooter({ text: 'ASAPs · Role Manager' });

        await interaction.channel.send({ embeds: [embed], components: [row] });
        return interaction.reply({ content: 'Role panel posted.', ephemeral: true });
      }

      if (commandName === 'setup-ticket') {
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('ticket:open').setLabel('Open Support Ticket').setEmoji('🎫').setStyle(ButtonStyle.Primary)
        );
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle('ASAPs Support')
          .setDescription('Need help with Discord Phoenix, ASAPs Launcher, or updates?\nClick the button below to open a private ticket channel.')
          .setImage(BANNERS.ticket)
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
        const role = interaction.guild?.roles.cache.get(roleId);
        if (!role || role.managed || role.id === interaction.guild.id || roleIsElevated(role)) {
          return interaction.reply({ content: 'That role cannot be assigned automatically.', ephemeral: true });
        }
        const hasRole = member.roles.cache.has(roleId);
        try {
          if (hasRole) {
            await member.roles.remove(roleId);
            return interaction.reply({ content: `Removed role <@&${roleId}>.`, ephemeral: true });
          } else {
            await member.roles.add(roleId);
            return interaction.reply({ content: `Added role <@&${roleId}>.`, ephemeral: true });
          }
        } catch {
          return interaction.reply({ content: 'Cannot update that role — make sure the bot role is above it in Server Settings → Roles.', ephemeral: true });
        }
      }

      if (id.startsWith('verify:')) {
        const parts = id.split(':');
        const mode = parts[1]; // 'direct' or 'code'
        const roleId = parts[2];
        const removeRoleId = parts[3] || '';
        const member = interaction.member;
        const role = interaction.guild?.roles.cache.get(roleId);
        if (!role || role.managed || role.id === interaction.guild.id || roleIsElevated(role)) {
          return interaction.reply({ content: 'That verified role is not allowed.', ephemeral: true });
        }
        if (!member || !member.roles || !roleId) return;

        if (member.roles.cache.has(roleId)) {
          return interaction.reply({ content: 'You are already verified!', ephemeral: true });
        }

        if (mode === 'code') {
          const code = String(Math.floor(1000 + Math.random() * 9000));
          const modal = new ModalBuilder()
            .setCustomId(`verify_submit:${code}:${roleId}:${removeRoleId}`)
            .setTitle(`Verify Code: ${code}`);
          const input = new TextInputBuilder()
            .setCustomId('verify_code_input')
            .setLabel(`Type the code "${code}" to enter the server`)
            .setPlaceholder(code)
            .setStyle(TextInputStyle.Short)
            .setMinLength(4)
            .setMaxLength(4)
            .setRequired(true);
          modal.addComponents(new ActionRowBuilder().addComponents(input));
          return interaction.showModal(modal);
        }

        try {
          await member.roles.add(roleId);
          if (removeRoleId && member.roles.cache.has(removeRoleId)) {
            await member.roles.remove(removeRoleId).catch(() => {});
          }
          return interaction.reply({ content: `✅ Verified! You now have <@&${roleId}> and full server access.`, ephemeral: true });
        } catch {
          return interaction.reply({ content: 'Cannot assign the verified role — make sure the bot role is above it in Server Settings → Roles.', ephemeral: true });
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
          { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageChannels] },
          { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] }
        ];
        if (botConfig.supportRoleId) {
          perms.push({
            id: botConfig.supportRoleId,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
          });
        }

        const validParent = botConfig.ticketCategoryId && interaction.guild.channels.cache.has(botConfig.ticketCategoryId)
          ? botConfig.ticketCategoryId
          : undefined;

        const ch = await interaction.guild.channels.create({
          name: safeName,
          type: ChannelType.GuildText,
          parent: validParent,
          permissionOverwrites: perms
        });

        const closeRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('ticket:close').setLabel('Close Ticket').setEmoji('🔒').setStyle(ButtonStyle.Danger)
        );
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle('Support Ticket Opened')
          .setDescription(`Hello ${interaction.user}! Please describe your issue and our team will assist you shortly.`)
          .setFooter({ text: 'ASAPs · Support' })
          .setTimestamp();

        await ch.send({ content: botConfig.supportRoleId ? `<@&${botConfig.supportRoleId}>` : undefined, embeds: [embed], components: [closeRow] });
        return interaction.reply({ content: `Ticket created: ${ch}`, ephemeral: true });
      }

      if (id === 'ticket:close') {
        await interaction.reply({ content: 'Closing ticket in 3 seconds...' });
        setTimeout(() => { interaction.channel.delete().catch(() => {}); }, 3000);
      }
    }

    // Modal Submissions (Verify Code Check)
    if (interaction.isModalSubmit() && interaction.customId.startsWith('verify_submit:')) {
      const parts = interaction.customId.split(':');
      const expectedCode = parts[1];
      const roleId = parts[2];
      const removeRoleId = parts[3] || '';
      const typed = String(interaction.fields.getTextInputValue('verify_code_input') || '').trim();
      if (typed !== expectedCode) {
        return interaction.reply({ content: `❌ Incorrect code. Please click Verify again and enter \`${expectedCode}\`.`, ephemeral: true });
      }
      const member = interaction.member;
      if (!member || !member.roles || !roleId) return;
      const role = interaction.guild?.roles.cache.get(roleId);
      if (!role || role.managed || role.id === interaction.guild.id || roleIsElevated(role)) {
        return interaction.reply({ content: 'That verified role is not allowed.', ephemeral: true });
      }
      try {
        await member.roles.add(roleId);
        if (removeRoleId && member.roles.cache.has(removeRoleId)) {
          await member.roles.remove(removeRoleId).catch(() => {});
        }
        return interaction.reply({ content: `✅ Verified! You now have <@&${roleId}> and full server access.`, ephemeral: true });
      } catch {
        return interaction.reply({ content: 'Cannot assign the verified role — make sure the bot role is above it in Server Settings → Roles.', ephemeral: true });
      }
    }
  } catch (err) {
    console.error('[ASAPs Bot] Interaction error:', err);
    if (!interaction.replied && !interaction.deferred) {
      interaction.reply({ content: 'Something went wrong. Please try again.', ephemeral: true }).catch(() => {});
    }
  }
  });
}

// ============================================================
// Web Dashboard REST API + Healthcheck HTTP Server
// ============================================================
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', chunk => {
      total += chunk.length;
      if (total > 10 * 1024 * 1024) { reject(new Error('File too large (max 7 MB image)')); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (total === 0) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function isSafeImageUrl(raw) {
  try {
    const u = new URL(String(raw || '').trim());
    if (u.protocol !== 'https:') return false;
    const h = u.hostname.toLowerCase();
    if (h === 'localhost' || h === '127.0.0.1' || h === '::1' || h.endsWith('.local')) return false;
    if (/^(10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(h)) return false;
    return true;
  } catch {
    return false;
  }
}

function isValidImageBuffer(buf) {
  if (!buf || buf.length < 12 || buf.length > 7 * 1024 * 1024) return false;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isGif = buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38;
  const isWebp = buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
                 buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50;
  return isPng || isJpg || isGif || isWebp;
}

function decodeSafeImageData(dataUri) {
  if (typeof dataUri !== 'string' || !/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(dataUri)) return null;
  try {
    const buf = Buffer.from(dataUri.split(',')[1], 'base64');
    return isValidImageBuffer(buf) ? buf : null;
  } catch {
    return null;
  }
}

function isSnowflake(val) {
  return /^\d{17,20}$/.test(String(val || '').trim());
}

function sendJson(req, res, status, data) {
  const origin = req.headers.origin || '';
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store'
  };
  if (ALLOWED_ORIGINS.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Headers'] = 'Content-Type, X-Admin-Key, Authorization';
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(data));
}

// Per-IP Rate Limiter + Auth Brute-Force Lockout
const rateHits = new Map();
const authFails = new Map();

function getClientIp(req) {
  const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xff || (req.socket && req.socket.remoteAddress) || 'unknown';
}

function checkRateLimit(map, key, maxHits, windowMs) {
  const now = Date.now();
  let arr = map.get(key) || [];
  arr = arr.filter(ts => now - ts < windowMs);
  if (arr.length >= maxHits) {
    map.set(key, arr);
    return false;
  }
  arr.push(now);
  map.set(key, arr);
  if (map.size > 5000) map.clear();
  return true;
}

function isAuthLockedOut(ip) {
  const now = Date.now();
  const arr = (authFails.get(ip) || []).filter(ts => now - ts < 5 * 60 * 1000);
  authFails.set(ip, arr);
  return arr.length >= 5;
}

function recordAuthFail(ip) {
  const now = Date.now();
  const arr = (authFails.get(ip) || []).filter(ts => now - ts < 5 * 60 * 1000);
  arr.push(now);
  authFails.set(ip, arr);
}

const SESSION_SECRET = crypto
  .createHash('sha256')
  .update(`${DASHBOARD_KEY || 'asaps'}:${CLIENT_ID}:${TOKEN.slice(0, 16)}`)
  .digest();

const ADMIN_KEY_HASH = DASHBOARD_KEY
  ? crypto.createHash('sha256').update(DASHBOARD_KEY, 'utf8').digest()
  : null;

function safeAdminKeyMatch(provided) {
  if (!ADMIN_KEY_HASH || !provided) return false;
  const h = crypto.createHash('sha256').update(String(provided), 'utf8').digest();
  return crypto.timingSafeEqual(h, ADMIN_KEY_HASH);
}

function assertChannelAccess(auth, ch) {
  if (!ch || !ch.isTextBased()) return { ok: false, status: 400, error: 'Invalid channel' };
  if (auth.mode === 'discord') {
    if (!ch.guildId || !auth.managedGuildIds.includes(ch.guildId)) {
      return { ok: false, status: 403, error: 'Forbidden: you do not have Manage Server permission on this server' };
    }
  }
  return { ok: true };
}

function assertHasManagedGuild(auth) {
  if (auth.mode === 'admin') return true;
  for (const g of client.guilds.cache.values()) {
    if (auth.managedGuildIds.includes(g.id)) return true;
  }
  return false;
}

function roleIsElevated(role) {
  if (!role) return true;
  const elevatedPermissions = [
    PermissionFlagsBits.Administrator,
    PermissionFlagsBits.ManageGuild,
    PermissionFlagsBits.ManageRoles,
    PermissionFlagsBits.ManageChannels,
    PermissionFlagsBits.ManageWebhooks,
    PermissionFlagsBits.ManageMessages,
    PermissionFlagsBits.ManageThreads,
    PermissionFlagsBits.ManageEvents,
    PermissionFlagsBits.ManageGuildExpressions,
    PermissionFlagsBits.ModerateMembers,
    PermissionFlagsBits.BanMembers,
    PermissionFlagsBits.KickMembers,
    PermissionFlagsBits.MuteMembers,
    PermissionFlagsBits.DeafenMembers,
    PermissionFlagsBits.MoveMembers,
    PermissionFlagsBits.MentionEveryone
  ];
  return elevatedPermissions.some(permission => role.permissions.has(permission));
}

function assertGuildAccess(auth, guildId) {
  if (!guildId) return { ok: false, status: 400, error: 'Guild is required' };
  if (auth.mode === 'discord' && !auth.managedGuildIds.includes(guildId)) {
    return { ok: false, status: 403, error: 'Forbidden: you do not have Manage Server permission on this server' };
  }
  if (!client.guilds.cache.has(guildId)) {
    return { ok: false, status: 400, error: 'Invalid guild' };
  }
  return { ok: true };
}

function assertRoleAccess(auth, guildId, roleId) {
  if (!roleId) return { ok: false, status: 400, error: 'Role is required' };
  const guildAccess = assertGuildAccess(auth, guildId);
  if (!guildAccess.ok) return guildAccess;
  const guild = client.guilds.cache.get(guildId);
  const role = guild.roles.cache.get(roleId);
  if (!role || role.managed || role.id === guild.id) {
    return { ok: false, status: 400, error: 'Invalid role for this server' };
  }
  if (roleIsElevated(role)) {
    return { ok: false, status: 400, error: 'Elevated or privileged roles cannot be assigned automatically' };
  }
  return { ok: true, guild, role };
}

function signSession(payload) {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifySession(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 2) return null;
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(parts[0]).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(parts[1]), Buffer.from(expected))) return null;
    const payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    if (!payload || !payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function getAuthContext(req) {
  const authHeader = String(req.headers['authorization'] || '').trim();
  if (authHeader.startsWith('Bearer ')) {
    const session = verifySession(authHeader.slice(7).trim());
    if (session && session.user) {
      return { mode: 'discord', user: session.user, managedGuildIds: Array.isArray(session.managedGuildIds) ? session.managedGuildIds : [] };
    }
  }
  if (DASHBOARD_KEY) {
    const provided = String(req.headers['x-admin-key'] || '').trim();
    if (safeAdminKeyMatch(provided)) {
      return { mode: 'admin', user: null, managedGuildIds: null };
    }
  }
  return null;
}

const PORT = Number(process.env.PORT || 3000);
const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  if (req.method === 'OPTIONS') {
    const h = {};
    if (ALLOWED_ORIGINS.has(origin)) {
      h['Access-Control-Allow-Origin'] = origin;
      h['Access-Control-Allow-Headers'] = 'Content-Type, X-Admin-Key, Authorization';
      h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    }
    res.writeHead(204, h);
    return res.end();
  }

  const url = (req.url || '/').split('?')[0];

  // Healthcheck root
  if (req.method === 'GET' && url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('ASAPs Discord Bot is online');
  }

  // Public read-only live status
  if (req.method === 'GET' && url === '/api/public/status') {
    return sendJson(req, res, 200, {
      online: client.isReady(),
      loginState,
      loginAttempts,
      tag: client.user ? client.user.tag : null,
      avatar: client.user ? client.user.displayAvatarURL({ size: 128 }) : null,
      ping: client.isReady() ? client.ws.ping : null,
      uptimeSec: Math.floor(process.uptime()),
      guildCount: client.isReady() ? client.guilds.cache.size : 0,
      welcomeIntentActive,
      dashboardConfigured: Boolean(DASHBOARD_KEY),
      release: cachedRelease ? { version: cachedRelease.version, launcher_version: cachedRelease.launcher_version } : null,
      launcherStats: getLauncherStats()
    });
  }

  // Anonymous Launcher Device Heartbeat (one-way hashed machine ID only, rate-limited)
  if (req.method === 'POST' && url === '/api/stats/ping') {
    const ip = getClientIp(req);
    if (!checkRateLimit(rateHits, 'ping:' + ip, 20, 60 * 1000)) {
      return sendJson(req, res, 429, { error: 'Rate limited' });
    }
    try {
      const body = await readJsonBody(req);
      const id = String(body.id || '').trim().toLowerCase();
      if (!/^[a-f0-9]{16,64}$/.test(id)) {
        return sendJson(req, res, 400, { error: 'Invalid device id' });
      }
      const app = body.app === 'phoenix2' ? 'phoenix2' : 'phoenix1';
      const version = String(body.version || '').trim().slice(0, 32);
      const now = Date.now();
      const existing = launcherDevices[id];
      if (!existing && Object.keys(launcherDevices).length >= 50000) {
        return sendJson(req, res, 200, { ok: true });
      }
      launcherDevices[id] = {
        firstSeen: existing && typeof existing.firstSeen === 'number' ? existing.firstSeen : now,
        lastSeen: now,
        app,
        version
      };
      scheduleSaveStats();
      return sendJson(req, res, 200, { ok: true });
    } catch {
      return sendJson(req, res, 400, { error: 'Bad request' });
    }
  }

  // Rate limit all /api/ routes (except public status)
  const clientIp = getClientIp(req);
  if (url.startsWith('/api/') && url !== '/api/public/status') {
    if (!checkRateLimit(rateHits, clientIp, 35, 60 * 1000)) {
      return sendJson(req, res, 429, { error: 'Too many requests — please wait a moment.' });
    }
  }

  // Discord OAuth2 Login: verify user's Discord access_token and issue signed 7-day session
  if (req.method === 'POST' && url === '/api/auth/discord-token') {
    try {
      const body = await readJsonBody(req);
      const accessToken = String(body.accessToken || '').trim();
      if (!accessToken) return sendJson(req, res, 400, { error: 'Missing Discord access token' });

      const userRes = await fetch('https://discord.com/api/v10/users/@me', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!userRes.ok) return sendJson(req, res, 401, { error: 'Invalid or expired Discord login token' });
      const u = await userRes.json();

      const guildsRes = await fetch('https://discord.com/api/v10/users/@me/guilds', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const userGuilds = guildsRes.ok ? await guildsRes.json() : [];
      const managedGuildIds = Array.isArray(userGuilds)
        ? userGuilds
            .filter(g => {
              if (g.owner) return true;
              try {
                const p = BigInt(g.permissions || '0');
                return (p & 0x8n) !== 0n || (p & 0x20n) !== 0n; // ADMINISTRATOR or MANAGE_GUILD
              } catch { return false; }
            })
            .map(g => String(g.id))
        : [];

      const avatarUrl = u.avatar
        ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${String(u.avatar).startsWith('a_') ? 'gif' : 'png'}?size=128`
        : `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(u.id) >> 22n) % 6}.png`;

      const user = {
        id: String(u.id),
        username: u.username,
        globalName: u.global_name || u.username,
        avatarUrl
      };
      const sessionToken = signSession({
        user,
        managedGuildIds,
        exp: Date.now() + 7 * 24 * 60 * 60 * 1000
      });
      return sendJson(req, res, 200, { token: sessionToken, user, managedGuildIds });
    } catch (err) {
      return sendJson(req, res, 500, { error: err.message || 'Discord login failed' });
    }
  }

  if (req.method === 'GET' && url === '/api/auth/me') {
    const auth = getAuthContext(req);
    if (!auth || auth.mode !== 'discord') return sendJson(req, res, 401, { error: 'Not signed in' });
    return sendJson(req, res, 200, { user: auth.user, managedGuildIds: auth.managedGuildIds });
  }

  // Protected Dashboard API
  if (url.startsWith('/api/')) {
    if (isAuthLockedOut(clientIp)) {
      return sendJson(req, res, 429, { error: 'Too many failed login attempts. Try again in 5 minutes.' });
    }
    const auth = getAuthContext(req);
    if (!auth) {
      recordAuthFail(clientIp);
      return sendJson(req, res, 401, { error: 'Please sign in with Discord or enter Admin Password' });
    }
    if (!client.isReady()) {
      return sendJson(req, res, 503, {
        error: 'Bot is still connecting to Discord',
        loginState,
        loginAttempts,
        lastLoginError,
        gatewayProbe,
        lastDebug
      });
    }

    try {
      if (req.method === 'GET' && url === '/api/guilds') {
        const guilds = [];
        for (const g of client.guilds.cache.values()) {
          if (auth.mode === 'discord' && !auth.managedGuildIds.includes(g.id)) continue;
          const textChannels = g.channels.cache
            .filter(c => c.type === ChannelType.GuildText || c.type === ChannelType.GuildAnnouncement)
            .sort((a, b) => a.rawPosition - b.rawPosition)
            .map(c => ({ id: c.id, name: c.name }));
          const categories = g.channels.cache
            .filter(c => c.type === ChannelType.GuildCategory)
            .sort((a, b) => a.rawPosition - b.rawPosition)
            .map(c => ({ id: c.id, name: c.name }));
          const roles = g.roles.cache
            .filter(r => !r.managed && r.id !== g.id)
            .sort((a, b) => b.position - a.position)
            .map(r => ({ id: r.id, name: r.name, color: r.hexColor }));
          guilds.push({
            id: g.id,
            name: g.name,
            memberCount: g.memberCount,
            channels: textChannels,
            categories,
            roles
          });
        }
        return sendJson(req, res, 200, { guilds, config: botConfig, welcomeIntentActive });
      }

      if (req.method === 'POST' && url === '/api/config') {
        if (!assertHasManagedGuild(auth)) {
          return sendJson(req, res, 403, { error: 'Forbidden: you must manage a server with ASAPs Bot' });
        }
        const body = await readJsonBody(req);
        for (const chKey of ['updateChannelId', 'welcomeChannelId', 'goodbyeChannelId', 'downloadPanelChannelId']) {
          const cid = typeof body[chKey] === 'string' ? body[chKey].trim() : '';
          if (cid) {
            const targetCh = await client.channels.fetch(cid).catch(() => null);
            const acc = assertChannelAccess(auth, targetCh);
            if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
          }
        }
        if (typeof body.updateChannelId === 'string') botConfig.updateChannelId = body.updateChannelId.trim();
        if (typeof body.downloadPanelChannelId === 'string') botConfig.downloadPanelChannelId = body.downloadPanelChannelId.trim();
        if (typeof body.downloadPanelMessageId === 'string') botConfig.downloadPanelMessageId = body.downloadPanelMessageId.trim();
        if (typeof body.downloadPanelTitle === 'string') botConfig.downloadPanelTitle = body.downloadPanelTitle.trim().slice(0, 200);
        if (typeof body.welcomeEnabled === 'boolean') botConfig.welcomeEnabled = body.welcomeEnabled;
        if (typeof body.welcomeChannelId === 'string') botConfig.welcomeChannelId = body.welcomeChannelId.trim();
        if (typeof body.welcomeTitle === 'string') botConfig.welcomeTitle = body.welcomeTitle.trim().slice(0, 250);
        if (typeof body.welcomeMessage === 'string') botConfig.welcomeMessage = body.welcomeMessage.trim().slice(0, 3000);
        if (typeof body.welcomeColor === 'string' && /^#?[0-9a-fA-F]{6}$/.test(body.welcomeColor.trim())) {
          botConfig.welcomeColor = body.welcomeColor.trim();
        }
        if (typeof body.welcomeImageUrl === 'string') {
          const u = body.welcomeImageUrl.trim();
          botConfig.welcomeImageUrl = (!u || isSafeImageUrl(u)) ? u : botConfig.welcomeImageUrl;
        }
        if (typeof body.welcomeImageData === 'string') {
          const d = body.welcomeImageData.trim();
          botConfig.welcomeImageData = (!d || decodeSafeImageData(d)) ? d : '';
        }
        if (typeof body.welcomeImageName === 'string') botConfig.welcomeImageName = body.welcomeImageName.trim();
        if (typeof body.welcomeAutoRoleId === 'string') {
          const roleId = body.welcomeAutoRoleId.trim();
          const guildId = typeof body.guildId === 'string' ? body.guildId.trim() : '';
          if (roleId) {
            const roleAccess = assertRoleAccess(auth, guildId, roleId);
            if (!roleAccess.ok) return sendJson(req, res, roleAccess.status, { error: roleAccess.error });
            if (!botConfig.welcomeAutoRoleIds || typeof botConfig.welcomeAutoRoleIds !== 'object') {
              botConfig.welcomeAutoRoleIds = {};
            }
            botConfig.welcomeAutoRoleIds[guildId] = roleId;
            botConfig.welcomeAutoRoleId = '';
          } else {
            if (guildId) {
              const guildAccess = assertGuildAccess(auth, guildId);
              if (!guildAccess.ok) return sendJson(req, res, guildAccess.status, { error: guildAccess.error });
              if (!botConfig.welcomeAutoRoleIds || typeof botConfig.welcomeAutoRoleIds !== 'object') {
                botConfig.welcomeAutoRoleIds = {};
              }
              delete botConfig.welcomeAutoRoleIds[guildId];
            }
          }
        }
        if (typeof body.goodbyeEnabled === 'boolean') botConfig.goodbyeEnabled = body.goodbyeEnabled;
        if (typeof body.goodbyeChannelId === 'string') botConfig.goodbyeChannelId = body.goodbyeChannelId.trim();
        if (typeof body.goodbyeTitle === 'string') botConfig.goodbyeTitle = body.goodbyeTitle.trim().slice(0, 250);
        if (typeof body.goodbyeMessage === 'string') botConfig.goodbyeMessage = body.goodbyeMessage.trim().slice(0, 3000);
        if (typeof body.goodbyeColor === 'string' && /^#?[0-9a-fA-F]{6}$/.test(body.goodbyeColor.trim())) {
          botConfig.goodbyeColor = body.goodbyeColor.trim();
        }
        if (typeof body.goodbyeImageUrl === 'string') {
          const u = body.goodbyeImageUrl.trim();
          botConfig.goodbyeImageUrl = (!u || isSafeImageUrl(u)) ? u : botConfig.goodbyeImageUrl;
        }
        if (typeof body.goodbyeImageData === 'string') {
          const d = body.goodbyeImageData.trim();
          botConfig.goodbyeImageData = (!d || decodeSafeImageData(d)) ? d : '';
        }
        if (typeof body.goodbyeImageName === 'string') botConfig.goodbyeImageName = body.goodbyeImageName.trim();
        if (typeof body.ticketCategoryId === 'string') botConfig.ticketCategoryId = body.ticketCategoryId.trim();
        if (typeof body.supportRoleId === 'string') botConfig.supportRoleId = body.supportRoleId.trim();
        if (typeof body.presenceText === 'string') botConfig.presenceText = body.presenceText.trim().slice(0, 120);
        if (typeof body.presenceType === 'string') botConfig.presenceType = body.presenceType.trim();
        if (typeof body.presenceStatus === 'string') botConfig.presenceStatus = body.presenceStatus.trim();
        if (typeof body.downloadPanelEnabled === 'boolean') botConfig.downloadPanelEnabled = body.downloadPanelEnabled;

        // Auto-sync live Discord panels (create once, edit in-place on future saves!)
        const sync = body.syncPanels && typeof body.syncPanels === 'object' ? body.syncPanels : null;
        if (sync) {
          // 1. Official Download Panel
          if (sync.download && sync.download.enabled && isSnowflake(sync.download.channelId)) {
            const ch = await client.channels.fetch(sync.download.channelId).catch(() => null);
            const acc = assertChannelAccess(auth, ch);
            if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
            let verLine = 'Windows 10 / 11 (x64) · Auto-Update';
            try {
              const info = cachedRelease || await fetchReleaseInfo();
              if (info) verLine = `Discord Phoenix \`v${info.version}\` · Launcher \`v${info.launcher_version}\``;
            } catch {}
            const pTitle = String(sync.download.title || 'Discord Phoenix — Official Download').trim().slice(0, 200);
            const embed = new EmbedBuilder()
              .setColor(BRAND_COLOR)
              .setTitle(pTitle)
              .setDescription(`${verLine}\n\nClick the button below to visit the official website.`)
              .setImage(BANNERS.download)
              .setFooter({ text: 'ASAPs · Official Download (Auto-Updated)' })
              .setTimestamp();
            const msgId = await upsertPanelMessage(ch, botConfig.downloadPanelChannelId, botConfig.downloadPanelMessageId, {
              embeds: [embed], components: buildDownloadComponents(), allowedMentions: { parse: [] }
            });
            botConfig.downloadPanelEnabled = true;
            botConfig.downloadPanelChannelId = ch.id;
            botConfig.downloadPanelMessageId = msgId;
            botConfig.downloadPanelTitle = pTitle;
          }

          // 2. Button Roles Panel
          if (sync.roles && isSnowflake(sync.roles.channelId) && Array.isArray(sync.roles.roles) && sync.roles.roles.length > 0) {
            const ch = await client.channels.fetch(sync.roles.channelId).catch(() => null);
            const acc = assertChannelAccess(auth, ch);
            if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
            const validRoles = sync.roles.roles.filter(r => isSnowflake(r && r.roleId)).slice(0, 5);
            if (validRoles.length > 0) {
              const row = new ActionRowBuilder();
              for (const r of validRoles) {
                const btn = new ButtonBuilder()
                  .setCustomId(`role:${String(r.roleId)}`)
                  .setLabel(String(r.label || 'Role').slice(0, 80))
                  .setStyle(ButtonStyle.Secondary);
                if (r.emoji) btn.setEmoji(String(r.emoji).trim());
                row.addComponents(btn);
              }
              const embed = new EmbedBuilder()
                .setColor(BRAND_COLOR)
                .setTitle(String(sync.roles.title || 'Select Your Roles').slice(0, 200))
                .setDescription(String(sync.roles.description || 'Click a button below to add or remove a role.').slice(0, 1500))
                .setFooter({ text: 'ASAPs · Role Manager' });
              const img = buildEmbedImageFiles(sync.roles.imageData, sync.roles.imageUrl, sync.roles.imageName || 'roles.png');
              if (img.embedImage) embed.setImage(img.embedImage);
              const msgId = await upsertPanelMessage(ch, botConfig.rolesPanelChannelId, botConfig.rolesPanelMessageId, {
                embeds: [embed], components: [row], files: img.files, allowedMentions: { parse: [] }
              });
              botConfig.rolesPanelChannelId = ch.id;
              botConfig.rolesPanelMessageId = msgId;
            }
          }

          // 3. Verify / Login Panel
          if (sync.verify && isSnowflake(sync.verify.channelId) && isSnowflake(sync.verify.roleId)) {
            const ch = await client.channels.fetch(sync.verify.channelId).catch(() => null);
            const acc = assertChannelAccess(auth, ch);
            if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
            const removeRoleId = isSnowflake(sync.verify.removeRoleId) ? String(sync.verify.removeRoleId).trim() : '';
            const mode = sync.verify.requireCode ? 'code' : 'direct';
            const customId = removeRoleId ? `verify:${mode}:${sync.verify.roleId}:${removeRoleId}` : `verify:${mode}:${sync.verify.roleId}`;
            let vColor = 0x22c55e;
            if (typeof sync.verify.color === 'string' && /^#?[0-9a-fA-F]{6}$/.test(sync.verify.color.trim())) {
              vColor = parseInt(sync.verify.color.trim().replace('#', ''), 16);
            }
            const row = new ActionRowBuilder().addComponents(
              new ButtonBuilder()
                .setCustomId(customId)
                .setLabel(String(sync.verify.buttonLabel || 'Verify & Enter Server').trim().slice(0, 80))
                .setEmoji('✅')
                .setStyle(ButtonStyle.Success)
            );
            const embed = new EmbedBuilder()
              .setColor(vColor)
              .setTitle(String(sync.verify.title || 'Server Verification').slice(0, 200))
              .setDescription(String(sync.verify.description || 'Welcome! Click the button below to verify your account and unlock full access to all channels.').slice(0, 2000))
              .setFooter({ text: 'ASAPs · Verification System' });
            const img = buildEmbedImageFiles(sync.verify.imageData, sync.verify.imageUrl, sync.verify.imageName || 'verify.png');
            if (img.embedImage) embed.setImage(img.embedImage);
            const msgId = await upsertPanelMessage(ch, botConfig.verifyPanelChannelId, botConfig.verifyPanelMessageId, {
              embeds: [embed], components: [row], files: img.files, allowedMentions: { parse: [] }
            });
            botConfig.verifyPanelChannelId = ch.id;
            botConfig.verifyPanelMessageId = msgId;
          }

          // 4. Support Ticket Panel
          if (sync.ticket && isSnowflake(sync.ticket.channelId)) {
            const ch = await client.channels.fetch(sync.ticket.channelId).catch(() => null);
            const acc = assertChannelAccess(auth, ch);
            if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
            const row = new ActionRowBuilder().addComponents(
              new ButtonBuilder()
                .setCustomId('ticket:open')
                .setLabel(String(sync.ticket.buttonLabel || 'Open Support Ticket').slice(0, 80))
                .setEmoji('🎫')
                .setStyle(ButtonStyle.Primary)
            );
            const embed = new EmbedBuilder()
              .setColor(BRAND_COLOR)
              .setTitle(String(sync.ticket.title || 'ASAPs Support').slice(0, 200))
              .setDescription(String(sync.ticket.description || 'Need help with Discord Phoenix, ASAPs Launcher, or server questions?\nClick the button below to open a private ticket with our staff team.').slice(0, 1500))
              .setFooter({ text: 'ASAPs · Support Ticket System' });
            const img = buildEmbedImageFiles(sync.ticket.imageData, sync.ticket.imageUrl, sync.ticket.imageName || 'ticket.png');
            if (img.embedImage) embed.setImage(img.embedImage);
            const msgId = await upsertPanelMessage(ch, botConfig.ticketPanelChannelId, botConfig.ticketPanelMessageId, {
              embeds: [embed], components: [row], files: img.files, allowedMentions: { parse: [] }
            });
            botConfig.ticketPanelChannelId = ch.id;
            botConfig.ticketPanelMessageId = msgId;
          }
        }

        saveConfig();
        applyPresence();
        return sendJson(req, res, 200, { ok: true, config: botConfig, welcomeIntentActive });
      }

      if (req.method === 'POST' && url === '/api/actions/test-welcome') {
        const body = await readJsonBody(req);
        const chId = String(body.channelId || botConfig.welcomeChannelId || '').trim();
        const ch = await client.channels.fetch(chId).catch(() => null);
        const acc = assertChannelAccess(auth, ch);
        if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.status === 400 ? 'Please select a Welcome Channel first' : acc.error });
        await ch.send(buildWelcomePayload(client.user, ch.guild));
        return sendJson(req, res, 200, { ok: true });
      }

      if (req.method === 'POST' && url === '/api/actions/test-goodbye') {
        const body = await readJsonBody(req);
        const chId = String(body.channelId || botConfig.goodbyeChannelId || '').trim();
        const ch = await client.channels.fetch(chId).catch(() => null);
        const acc = assertChannelAccess(auth, ch);
        if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.status === 400 ? 'Please select a Goodbye Channel first' : acc.error });
        await ch.send(buildGoodbyePayload(client.user, ch.guild));
        return sendJson(req, res, 200, { ok: true });
      }

      if (req.method === 'POST' && url === '/api/actions/send-download') {
        const body = await readJsonBody(req);
        const ch = await client.channels.fetch(body.channelId).catch(() => null);
        const acc = assertChannelAccess(auth, ch);
        if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
        let verLine = 'Windows 10 / 11 (x64) · Auto-Update';
        try {
          const info = await fetchReleaseInfo();
          verLine = `Discord Phoenix \`v${info.version}\` · Launcher \`v${info.launcher_version}\``;
        } catch {}
        const panelTitle = body.title ? String(body.title).slice(0, 200) : 'Discord Phoenix — Official Download';
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle(panelTitle)
          .setDescription(body.description ? String(body.description).slice(0, 2000) : `${verLine}\n\nClick the button below to visit the official website.`)
          .setImage(BANNERS.download)
          .setFooter({ text: 'ASAPs · Official Download (Auto-Updated)' })
          .setTimestamp();
        const sent = await ch.send({ embeds: [embed], components: buildDownloadComponents() });
        botConfig.downloadPanelChannelId = ch.id;
        botConfig.downloadPanelMessageId = sent.id;
        botConfig.downloadPanelTitle = panelTitle;
        saveConfig();
        return sendJson(req, res, 200, { ok: true, config: botConfig });
      }

      if (req.method === 'POST' && url === '/api/actions/send-announce') {
        const body = await readJsonBody(req);
        const ch = await client.channels.fetch(body.channelId).catch(() => null);
        const acc = assertChannelAccess(auth, ch);
        if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
        const title = String(body.title || '').trim().slice(0, 250);
        const message = String(body.message || '').trim().slice(0, 3500);
        const imageUrl = String(body.imageUrl || '').trim();
        const thumbnailUrl = String(body.thumbnailUrl || '').trim();
        const imageData = String(body.imageData || '').trim();
        const imageName = String(body.imageName || 'image.png').replace(/[^a-zA-Z0-9._-]/g, '_') || 'image.png';

        if (!title && !message && !imageUrl && !imageData) {
          return sendJson(req, res, 400, { error: 'Title, message, or image is required' });
        }
        let color = BRAND_COLOR;
        if (typeof body.color === 'string' && /^#?[0-9a-fA-F]{6}$/.test(body.color.trim())) {
          color = parseInt(body.color.trim().replace('#', ''), 16);
        }
        const footerText = String(body.footer || 'ASAPs · Official Announcement').trim().slice(0, 120);
        const embed = new EmbedBuilder().setColor(color).setFooter({ text: footerText }).setTimestamp();
        if (title) embed.setTitle(title);
        if (message) embed.setDescription(message);
        if (thumbnailUrl && isSafeImageUrl(thumbnailUrl)) embed.setThumbnail(thumbnailUrl);

        const files = [];
        const annBuf = decodeSafeImageData(imageData);
        if (annBuf) {
          files.push(new AttachmentBuilder(annBuf, { name: imageName }));
          embed.setImage(`attachment://${imageName}`);
        } else if (imageUrl && isSafeImageUrl(imageUrl)) {
          embed.setImage(imageUrl);
        }

        const components = [];
        if (Array.isArray(body.buttons) && body.buttons.length > 0) {
          const row = new ActionRowBuilder();
          let added = 0;
          for (const b of body.buttons.slice(0, 5)) {
            if (!b || !b.label || !b.url || !isSafeImageUrl(String(b.url).trim())) continue;
            const btn = new ButtonBuilder()
              .setLabel(String(b.label).trim().slice(0, 80))
              .setStyle(ButtonStyle.Link)
              .setURL(String(b.url).trim());
            if (b.emoji) btn.setEmoji(String(b.emoji).trim());
            row.addComponents(btn);
            added++;
          }
          if (added > 0) components.push(row);
        }

        const mention = body.pingEveryone ? '@everyone' : undefined;
        const allowedMentions = body.pingEveryone ? { parse: ['everyone'] } : { parse: [] };
        await ch.send({ content: mention, embeds: [embed], components, files, allowedMentions });
        return sendJson(req, res, 200, { ok: true });
      }

      if (req.method === 'POST' && url === '/api/actions/send-roles') {
        const body = await readJsonBody(req);
        const ch = await client.channels.fetch(body.channelId).catch(() => null);
        const acc = assertChannelAccess(auth, ch);
        if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
        const roles = Array.isArray(body.roles) ? body.roles.filter(r => isSnowflake(r && r.roleId)).slice(0, 5) : [];
        if (roles.length === 0) return sendJson(req, res, 400, { error: 'Select at least 1 role' });
        const row = new ActionRowBuilder();
        for (const r of roles) {
          const btn = new ButtonBuilder()
            .setCustomId(`role:${String(r.roleId)}`)
            .setLabel(String(r.label || 'Role').slice(0, 80))
            .setStyle(ButtonStyle.Secondary);
          if (r.emoji) btn.setEmoji(String(r.emoji).trim());
          row.addComponents(btn);
        }
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle(String(body.title || 'Select Your Roles').slice(0, 200))
          .setDescription(String(body.description || 'Click a button below to add or remove a role.').slice(0, 1500))
          .setFooter({ text: 'ASAPs · Role Manager' });
        const files = [];
        const imageData = String(body.imageData || '').trim();
        const imageUrl = String(body.imageUrl || '').trim();
        const imageName = String(body.imageName || 'roles.png').replace(/[^a-zA-Z0-9._-]/g, '_') || 'roles.png';
        const safeBuf = decodeSafeImageData(imageData);
        if (safeBuf) {
          files.push(new AttachmentBuilder(safeBuf, { name: imageName }));
          embed.setImage(`attachment://${imageName}`);
        } else if (imageUrl && isSafeImageUrl(imageUrl)) {
          embed.setImage(imageUrl);
        }
        await ch.send({ embeds: [embed], components: [row], files, allowedMentions: { parse: [] } });
        return sendJson(req, res, 200, { ok: true });
      }

      if (req.method === 'POST' && url === '/api/actions/send-verify') {
        const body = await readJsonBody(req);
        const ch = await client.channels.fetch(body.channelId).catch(() => null);
        const acc = assertChannelAccess(auth, ch);
        if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
        const roleId = String(body.roleId || '').trim();
        if (!isSnowflake(roleId)) return sendJson(req, res, 400, { error: 'Please select a Verified Role first' });
        const removeRoleId = isSnowflake(body.removeRoleId) ? String(body.removeRoleId).trim() : '';
        const mode = body.requireCode ? 'code' : 'direct';
        const btnLabel = String(body.buttonLabel || 'Verify & Enter Server').trim().slice(0, 80);

        let color = 0x22c55e;
        if (typeof body.color === 'string' && /^#?[0-9a-fA-F]{6}$/.test(body.color.trim())) {
          color = parseInt(body.color.trim().replace('#', ''), 16);
        }

        const customId = removeRoleId ? `verify:${mode}:${roleId}:${removeRoleId}` : `verify:${mode}:${roleId}`;
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId(customId)
            .setLabel(btnLabel)
            .setEmoji('✅')
            .setStyle(ButtonStyle.Success)
        );
        const embed = new EmbedBuilder()
          .setColor(color)
          .setTitle(String(body.title || 'Server Verification').slice(0, 200))
          .setDescription(String(body.description || 'Welcome! Click the button below to verify your account and unlock full access to all channels.').slice(0, 2000))
          .setFooter({ text: 'ASAPs · Verification System' });

        const files = [];
        const imageData = String(body.imageData || '').trim();
        const imageUrl = String(body.imageUrl || '').trim();
        const imageName = String(body.imageName || 'verify.png').replace(/[^a-zA-Z0-9._-]/g, '_') || 'verify.png';
        const verBuf = decodeSafeImageData(imageData);
        if (verBuf) {
          files.push(new AttachmentBuilder(verBuf, { name: imageName }));
          embed.setImage(`attachment://${imageName}`);
        } else if (imageUrl && isSafeImageUrl(imageUrl)) {
          embed.setImage(imageUrl);
        }

        await ch.send({ embeds: [embed], components: [row], files, allowedMentions: { parse: [] } });
        return sendJson(req, res, 200, { ok: true });
      }

      if (req.method === 'POST' && url === '/api/actions/send-ticket') {
        const body = await readJsonBody(req);
        const ch = await client.channels.fetch(body.channelId).catch(() => null);
        const acc = assertChannelAccess(auth, ch);
        if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
        if (typeof body.ticketCategoryId === 'string') botConfig.ticketCategoryId = body.ticketCategoryId.trim();
        if (typeof body.supportRoleId === 'string') botConfig.supportRoleId = body.supportRoleId.trim();
        saveConfig();
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('ticket:open')
            .setLabel(String(body.buttonLabel || 'Open Support Ticket').slice(0, 80))
            .setEmoji('🎫')
            .setStyle(ButtonStyle.Primary)
        );
        const embed = new EmbedBuilder()
          .setColor(BRAND_COLOR)
          .setTitle(String(body.title || 'ASAPs Support').slice(0, 200))
          .setDescription(String(body.description || 'Need help with Discord Phoenix, ASAPs Launcher, or updates?\nClick the button below to open a private ticket channel.').slice(0, 1500))
          .setFooter({ text: 'ASAPs · Support Ticket System' });
        const files = [];
        const imageData = String(body.imageData || '').trim();
        const imageUrl = String(body.imageUrl || '').trim();
        const imageName = String(body.imageName || 'ticket.png').replace(/[^a-zA-Z0-9._-]/g, '_') || 'ticket.png';
        const safeBuf = decodeSafeImageData(imageData);
        if (safeBuf) {
          files.push(new AttachmentBuilder(safeBuf, { name: imageName }));
          embed.setImage(`attachment://${imageName}`);
        } else if (imageUrl && isSafeImageUrl(imageUrl)) {
          embed.setImage(imageUrl);
        }
        await ch.send({ embeds: [embed], components: [row], files, allowedMentions: { parse: [] } });
        return sendJson(req, res, 200, { ok: true });
      }

      if (req.method === 'POST' && url === '/api/actions/check-update') {
        if (!assertHasManagedGuild(auth)) {
          return sendJson(req, res, 403, { error: 'Forbidden' });
        }
        const body = await readJsonBody(req);
        if (typeof body.updateChannelId === 'string' && body.updateChannelId.trim()) {
          const targetCh = await client.channels.fetch(body.updateChannelId.trim()).catch(() => null);
          const acc = assertChannelAccess(auth, targetCh);
          if (!acc.ok) return sendJson(req, res, acc.status, { error: acc.error });
          botConfig.updateChannelId = body.updateChannelId.trim();
          saveConfig();
        }
        const result = await checkForReleaseUpdate(true);
        return sendJson(req, res, 200, result);
      }

      return sendJson(req, res, 404, { error: 'Unknown API endpoint' });
    } catch (err) {
      return sendJson(req, res, 500, { error: err.message || 'Server error' });
    }
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});
server.headersTimeout = 10000;
server.requestTimeout = 15000;
server.keepAliveTimeout = 5000;
server.listen(PORT, () => {
  console.log('[ASAPs Bot] HTTP & Web Dashboard API listening on port ' + PORT);
});

let loginState = 'starting';
let loginAttempts = 0;
let lastLoginError = null;
let gatewayProbe = null;
let lastDebug = [];

async function probeDiscordGateway() {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch('https://discord.com/api/v10/gateway/bot', {
      headers: { Authorization: `Bot ${TOKEN}` },
      signal: ctrl.signal
    });
    clearTimeout(t);
    const retryAfter = res.headers.get('retry-after') || null;
    const cfRay = res.headers.get('cf-ray') || null;
    const remaining = res.headers.get('x-ratelimit-remaining') || null;
    gatewayProbe = { status: res.status, retryAfter, remaining, cfRay, at: new Date().toISOString() };
  } catch (e) {
    gatewayProbe = { status: 'ERR', message: sanitizeErr(e), at: new Date().toISOString() };
  }
}

function sanitizeErr(err) {
  let raw = String((err && (err.message || err.code)) || err || 'Unknown error');
  if (TOKEN) raw = raw.split(TOKEN).join('[redacted]');
  raw = raw.replace(/(token|authorization)\s*[:=]\s*\S+/gi, '$1: [redacted]');
  return raw.replace(/[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{20,}/g, '[redacted]').slice(0, 140);
}

function loginWithTimeout(c, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Discord login timed out after ' + (ms / 1000) + 's')), ms);
    c.login(TOKEN).then(
      v => { clearTimeout(timer); resolve(v); },
      e => { clearTimeout(timer); reject(e); }
    );
  });
}

async function startBot(withMembersIntent = true, retryDelayMs = 30000) {
  loginAttempts++;
  loginState = 'connecting';
  lastDebug = [];
  await probeDiscordGateway();
  if (gatewayProbe && gatewayProbe.status === 429) {
    loginState = 'rate_limited';
    lastLoginError = `Discord API HTTP 429 (retry-after: ${gatewayProbe.retryAfter || 'unknown'}s)`;
    const waitMs = Math.max(60000, Math.min(3600000, (Number(gatewayProbe.retryAfter) || 120) * 1000));
    console.error(`[ASAPs Bot] Rate limited by Discord (429). Waiting ${Math.round(waitMs / 1000)}s...`);
    setTimeout(() => startBot(withMembersIntent, 60000), waitMs);
    return;
  }
  if (gatewayProbe && gatewayProbe.status === 401) {
    loginState = 'unauthorized';
    lastLoginError = 'Discord API HTTP 401 (Invalid/Revoked DISCORD_TOKEN)';
    return;
  }
  try {
    try { client.destroy(); } catch {}
    client = createDiscordClient(withMembersIntent);
    welcomeIntentActive = withMembersIntent;
    attachClientListeners(client);
    await loginWithTimeout(client, 45000);
    if (!client.isReady()) {
      loginState = 'waiting_ready';
    }
  } catch (err) {
    const msg = sanitizeErr(err);
    lastLoginError = msg;
    if (msg.includes('disallowed intents') && withMembersIntent) {
      console.warn('[ASAPs Bot] Server Members Intent is disabled in Discord Developer Portal. Falling back to Guilds-only mode.');
      return startBot(false, retryDelayMs);
    }
    loginState = msg.toLowerCase().includes('429') || msg.toLowerCase().includes('rate') ? 'rate_limited' : 'retrying';
    console.error(`[ASAPs Bot] Login failed (attempt ${loginAttempts}): ${msg}. Retrying in ${retryDelayMs / 1000}s...`);
    setTimeout(() => startBot(withMembersIntent, Math.min(180000, retryDelayMs * 2)), retryDelayMs);
  }
}

fetchReleaseInfo().catch(() => {});
startBot(true, 30000);
