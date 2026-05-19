module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['.'],
          alias: {
            '@db': './app/db.ts',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};