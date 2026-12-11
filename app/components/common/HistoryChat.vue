<template>
	<BaseIsland class="history-chat" title="История чата WhatsApp" prepend-icon="mdi:message-outline">
		<div class="hc-messages">
			<div v-for="(message, index) in messages" :key="index" class="hc-message" :class="{ outgoing: message.outgoing }">
				{{ message.text }}
				<time class="hc-time">{{ message.time }}</time>
			</div>
		</div>
		<form class="hc-compose" @submit.prevent="send">
			<BaseTextBox v-model="text" placeholder="Сообщение..." aria-label="Сообщение" />
			<BaseButton type="submit" prepend-icon="mdi:send" aria-label="Добавить сообщение" :disabled="!text.trim()" />
		</form>
		<p class="hc-note">Локальный чат прототипа · сообщения не отправляются абоненту</p>
	</BaseIsland>
</template>
<script lang="ts" setup>
import BaseIsland from './base/BaseIsland.vue';
import BaseTextBox from './base/BaseTextBox.vue';
import BaseButton from './base/BaseButton.vue';
const text = ref('');
const messages = ref([
	{ text: 'Добрый день! Когда придёт техник?', time: '28.04.2026 14:15', outgoing: false },
	{ text: 'Здравствуйте! Техник прибудет 30.04.2026.', time: '28.04.2026 14:20', outgoing: true },
]);
function send() {
	if (!text.value.trim()) return;
	messages.value.push({
		text: text.value.trim(),
		time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
		outgoing: true,
	});
	text.value = '';
}
</script>
<style lang="scss">
.history-chat {
	.hc-messages {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding-block: 0.75rem;
		.hc-message {
			align-self: flex-start;
			max-width: 85%;
			padding: 1rem;
			background: #eff6ff;
			border-radius: 0.75rem;
			white-space: pre-wrap;
			font-size: 0.875rem;
			&.outgoing {
				align-self: flex-end;
				background: #dcfce7;
			}
			.hc-time {
				display: block;
				margin-top: 0.4rem;
				color: #64748b;
				font-size: 0.7rem;
			}
		}
	}
	.hc-compose {
		display: flex;
		gap: 0.5rem;
		margin-top: 1rem;
		.base-text-box {
			flex: 1;
		}
	}
	.hc-note {
		font-size: 0.75rem;
		color: #94a3b8;
		margin-bottom: 0;
	}
}
</style>
