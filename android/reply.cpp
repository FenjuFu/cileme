#include <jni.h>
#include "llama.h"
#include <memory>
#include <string>
#include <vector>

static std::string generate(const char * path, const std::string & prompt) {
    static const bool initialized = [] { llama_backend_init(); return true; }();
    (void) initialized;
    auto mp = llama_model_default_params();
    mp.n_gpu_layers = 0;
    std::unique_ptr<llama_model, decltype(&llama_model_free)> model(
        llama_model_load_from_file(path, mp), llama_model_free);
    if (!model) return {};
    const auto * vocab = llama_model_get_vocab(model.get());
    std::vector<llama_token> tokens(1536);
    int n = llama_tokenize(vocab, prompt.data(), prompt.size(), tokens.data(), tokens.size(), false, true);
    if (n <= 0) return {};
    auto cp = llama_context_default_params();
    cp.n_ctx = 2048;
    cp.n_batch = 512;
    cp.n_threads = cp.n_threads_batch = 4;
    std::unique_ptr<llama_context, decltype(&llama_free)> ctx(
        llama_init_from_model(model.get(), cp), llama_free);
    if (!ctx) return {};
    for (int i = 0; i < n; i += 512) {
        if (llama_decode(ctx.get(), llama_batch_get_one(tokens.data()+i, std::min(n-i,512)))) return {};
    }
    std::unique_ptr<llama_sampler, decltype(&llama_sampler_free)> sampler(
        llama_sampler_chain_init(llama_sampler_chain_default_params()), llama_sampler_free);
    llama_sampler_chain_add(sampler.get(), llama_sampler_init_top_k(40));
    llama_sampler_chain_add(sampler.get(), llama_sampler_init_temp(0.7f));
    llama_sampler_chain_add(sampler.get(), llama_sampler_init_dist(LLAMA_DEFAULT_SEED));
    std::string output;
    for (int i = 0; i < 384; i++) {
        auto id = llama_sampler_sample(sampler.get(), ctx.get(), -1);
        if (llama_vocab_is_eog(vocab, id)) return output;
        char piece[512];
        int len = llama_token_to_piece(vocab, id, piece, sizeof(piece), 0, false);
        if (len < 0) return {};
        output.append(piece, len);
        if (llama_decode(ctx.get(), llama_batch_get_one(&id,1))) return {};
    }
    return {};
}

extern "C" JNIEXPORT jbyteArray JNICALL
Java_dev_cileme_Main_infer(JNIEnv *env, jclass, jstring file, jbyteArray input) {
    std::string prompt(env->GetArrayLength(input), '\0');
    env->GetByteArrayRegion(input, 0, prompt.size(), reinterpret_cast<jbyte*>(prompt.data()));
    auto path = env->GetStringUTFChars(file, nullptr);
    if (!path) return nullptr;
    std::string text;
    try { text = generate(path, prompt); } catch (...) {}
    env->ReleaseStringUTFChars(file, path);
    auto result = env->NewByteArray(text.size());
    if (result) env->SetByteArrayRegion(result, 0, text.size(), reinterpret_cast<const jbyte*>(text.data()));
    return result;
}
