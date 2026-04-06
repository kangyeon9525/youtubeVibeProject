import * as subscriptionService from '../services/subscriptionService.js';

export const toggleSubscription = async (req, res) => {
  try {
    const result = await subscriptionService.toggleSubscription(
      req.user._id,
      req.params.channelId
    );
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '구독 처리에 실패했습니다.',
    });
  }
};

export const getMySubscriptions = async (req, res) => {
  try {
    const channels = await subscriptionService.getMySubscriptions(req.user._id);
    res.json(channels);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '구독 목록 조회에 실패했습니다.',
    });
  }
};

export const getSubscriptionStatus = async (req, res) => {
  try {
    const result = await subscriptionService.getSubscriptionStatus(
      req.user._id,
      req.params.channelId
    );
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '구독 상태 조회에 실패했습니다.',
    });
  }
};
