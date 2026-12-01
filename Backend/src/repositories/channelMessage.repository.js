import ChannelMessage from "../models/channelMessage.model.js"

class ChannelMessageRepository {
    async create(content, channel_id, user_id) {
        const created = await ChannelMessage.create({
            contenido: content,
            fk_id_canal: channel_id,
            fk_id_usuario: user_id
        })
        return await created.populate('fk_id_usuario', 'nombre email')
    }

    async getById(message_id) {
        return await ChannelMessage.findById(message_id).populate('fk_id_usuario', 'nombre email')
    }

    async getAllByChannelId(channel_id) {
        return await ChannelMessage
            .find({ fk_id_canal: channel_id })
            .populate('fk_id_usuario', 'nombre email')
            .sort({ fecha_creacion: 1 })
    }

    async updateById(message_id, content) {
        return await ChannelMessage.findByIdAndUpdate(
            message_id,
            {
                contenido: content,
                editado: true
            },
            { new: true, runValidators: true }
        ).populate('fk_id_usuario', 'nombre email')
    }

    async deleteById(message_id) {
        return await ChannelMessage.findByIdAndDelete(message_id)
    }

    async deleteAllByChannelId(channel_id) {
        return await ChannelMessage.deleteMany({ fk_id_canal: channel_id })
    }

    async deleteAllByChannelIds(channel_ids) {
        if (!channel_ids || channel_ids.length === 0) return
        return await ChannelMessage.deleteMany({ fk_id_canal: { $in: channel_ids } })
    }
}

const channel_message_repository = new ChannelMessageRepository()
export default channel_message_repository
