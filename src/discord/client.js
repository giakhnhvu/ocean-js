import { Client, Events } from 'discord.js'
import { GatewayIntentBits } from 'discord-api-types/v10'

import { ready } from './events/ready.js'
import { guild_create } from './events/guild_create.js'
import { voice_state_update } from './events/voice_state_update.js'
import { interaction_create } from './events/interaction_create.js'
import { channel_delete } from './events/channel_delete.js'
import { message_create } from './events/message_create.js'

export const client = new Client({
  intents:
    GatewayIntentBits.Guilds |
    GatewayIntentBits.GuildMembers |
    GatewayIntentBits.GuildModeration |
    GatewayIntentBits.GuildVoiceStates |
    GatewayIntentBits.GuildMessages |
    GatewayIntentBits.GuildMessageReactions |
    GatewayIntentBits.MessageContent,
})

client.on(Events.ClientReady, ready)
client.on(Events.GuildCreate, guild_create)
client.on(Events.VoiceStateUpdate, voice_state_update)
client.on(Events.InteractionCreate, interaction_create)
client.on(Events.ChannelDelete, channel_delete)
client.on(Events.MessageCreate, message_create)
