<script setup>
import ChatMessageClear from "@/components/ChatMessageClear.vue";
import { sendMessage } from "@/services/chatApi.js";
import { ref, watch, onMounted, nextTick } from "vue";
import { Send, Copy, Loader } from "@lucide/vue";
import { useClipboard } from "@/composables/useClipboard.js";

const messages = ref([]);
const messagesInput = ref("");
const loading = ref(false);
const inputRef = ref(null);
const chatWrapper = ref(null);

onMounted(() => {
  const chatSaved = localStorage.getItem("chatMessages");
  if (chatSaved) {
    messages.value = JSON.parse(chatSaved);
  }
});

async function handleSubmit() {
  const content = messagesInput.value.trim();

  if (!content || loading.value) return;

  messages.value.push({
    id: crypto.randomUUID(),
    role: "user",
    content,
  });

  messagesInput.value = '';
  loading.value = true;

  try {
    const reply = await sendMessage(messages.value);
    messages.value.push(reply);

  } catch (error) {
    console.error("Error sending message:", error);

    messages.value.push({
      id: crypto.randomUUID(),
      role: "assistant",
      content: "Sorry, something went wrong.",
      colors: [],
    });

   } finally {
     loading.value = false;
     inputRef.value?.focus();
  }
}

watch(messages, (newMessages) => {
  localStorage.setItem("chatMessages", JSON.stringify(newMessages));
}, { deep: true });

watch(messages, async () => {
  await nextTick();
  if (chatWrapper.value) {
    chatWrapper.value.scrollTop = chatWrapper.value.scrollHeight;
  }
}, { deep: true });

function handleClearChat() {
  messages.value = [];
  localStorage.removeItem("chatMessages");
}

const { copiedText, error, copy, isSupported } = useClipboard()
</script>

<template>
  <div class="chat-container">
  <h2 v-if="messages.length === 0" class="title-page">How can I help you? I know everything about blue...</h2>
  <div class="chat-wrapper" ref="chatWrapper">
  <div v-for="message in messages" :key="message.id" :data-id="message.id" :class="[ 'message', message.role ]">
    <div class="bubble">
      {{ message.content }}
    </div>
    <div class="color-palette">
    <div v-for="color in message.colors" :key="color.hex" class="color-item">
      <div class="color-swatch" :style="{ backgroundColor: color.hex }"></div>
      <span>{{ color.name }}</span>
      <code>{{ color.hex }}</code>
      <div v-if="isSupported">
      <button @click="copy(color.hex)">{{ copiedText === color.hex ? 'Copied!' : 'Copy' }} <Copy :size="18"/></button>
      <p v-if="error">Error during copy!</p>
        </div>
      <div v-else>
        <p>Clipboard is not supported by your browser.</p>
      </div>
    </div>
      </div>
  </div>
  <h3 v-if="loading" class="thinking"><Loader class="loader" />I'm thinking...(it may take a while, cold start!) <Loader class="loader" /></h3>
  </div>
  <form class="chat-input" @submit.prevent="handleSubmit">
  <input type="text" id="chat-message" ref="inputRef" v-model="messagesInput" name="message" placeholder="Write something about blue...">
  <button type="submit" class="submit-button" :disabled="loading">Send <Send :size="22"/></button>
  </form>
    <ChatMessageClear @clearChat="handleClearChat" />
  </div>
</template>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.chat-wrapper {
  min-height: 0;
  overflow-y: auto;
  flex: 1;
}

.chat-input {
  display: flex;
}

.chat-input input {
  flex: 1;
}

#chat-message {
  padding: 4px;
}

.submit-button {
  padding: 10px;
}

.message {
  display: flex;
  margin: 10px 0 5px 0;
}

.message.user {
  justify-content: flex-end;
}

.message.assistant {
  justify-content: flex-start;
}

@media (max-width: 768px) {
  .message.assistant {
    flex-direction: column;
  }
}

.bubble {
  max-width: 70%;
  padding: 10px 14px;
  border-radius: 16px;
  line-height: 1.4;
  word-wrap: break-word;
}

.message.user .bubble {
  background-color: #00336d;
  color: white;
  border-bottom-right-radius: 4px;
}

.message.assistant .bubble {
  background-color: #2c3e50;
  color: white;
  border-bottom-left-radius: 4px;
}

.thinking {
  animation: thinking-pulse 1.8s ease-in-out infinite;
}

.loader {
  margin: 0 20px;
}

@keyframes thinking-pulse {
  0%, 100% {
    opacity: 0.4;
  }
  50% {
    opacity: 1;
  }
}

.color-palette {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 10px;
}

.color-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-swatch {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.color-item code {
  font-size: 12px;
  color: blue;
  padding: 8px;
  background-color: white;
  border-radius: 25px;
}
</style>
