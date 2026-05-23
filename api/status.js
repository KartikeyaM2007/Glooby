import { getConfig, getMissingLiveKeys } from '../src/config.js';

export default function handler(_req, res) {
  const config = getConfig();
  res.status(200).json({
    ok: true,
    runtime: 'vercel',
    missingLiveKeys: getMissingLiveKeys(config)
  });
}
