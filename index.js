const { Client, GatewayIntentBits } = require('discord.js');
const { joinVoiceChannel, VoiceConnectionStatus } = require('@discordjs/voice');
const express = require('express');
process.env.DISCORDJS_WAV_TIMEOUT = "30000"; // Naikkan timeout ke 30 detik

// Setup Web Server agar Hugging Face tidak error
const app = express();
app.get('/', (req, res) => res.send('Bot AFK Running!'));
app.listen(7860, () => console.log('Listening on port 7860'));

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates]
});

const CONFIG = {
    TOKEN: process.env.DISCORD_TOKEN,
    CHANNEL_ID: process.env.CHANNEL_ID,
    GUILD_ID: process.env.GUILD_ID
};

async function connectToChannel() {
    try {
        const channel = client.channels.cache.get(CONFIG.CHANNEL_ID);
        if (!channel) return;

        const connection = joinVoiceChannel({
            channelId: CONFIG.CHANNEL_ID,
            guildId: CONFIG.GUILD_ID,
            adapterCreator: channel.guild.voiceAdapterCreator,
            selfDeaf: false,
            selfMute: true
        });

        connection.on(VoiceConnectionStatus.Disconnected, () => {
            console.log("Terputus! Mencoba nyambung lagi...");
            setTimeout(connectToChannel, 5000);
        });
    } catch (e) {
        console.error(e);
    }
}

client.on('ready', () => {
    console.log(`Logged in as ${client.user.tag}`);
    connectToChannel();
});

// Fitur Anti-Kick
client.on('voiceStateUpdate', (oldState, newState) => {
    if (oldState.member.id === client.user.id && !newState.channelId) {
        setTimeout(connectToChannel, 3000);
    }
});

// Ganti baris client.login(CONFIG.TOKEN) lama dengan ini:
process.on('unhandledRejection', error => {
    console.error('Unhandled promise rejection:', error);
});

async function startBot() {
    try {
        await client.login(CONFIG.TOKEN);
    } catch (err) {
        console.error("Gagal login, mencoba lagi dalam 10 detik...", err.message);
        setTimeout(startBot, 10000);
    }
}

startBot();