// components/ui/Avatar.js
// Avatar component for user profile images and initials

import React from 'react';
import { StyleSheet, View, Image } from 'react-native';
import { COLORS, TYPOGRAPHY, RADIUS } from '../../constants/theme';
import Text from './Text';

/**
 * Avatar component for displaying user images or initials
 *
 * @param {string} source - Image source URI
 * @param {string} name - Full name (used for initials if no image)
 * @param {string} initials - Custom initials override
 * @param {string} size - Avatar size: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
 * @param {string} backgroundColor - Custom background color for initials
 * @param {string} textColor - Custom text color for initials
 * @param {boolean} bordered - Add border around avatar
 * @param {object} style - Additional styles
 */
const Avatar = ({
  source,
  name,
  initials: customInitials,
  size = 'md',
  backgroundColor,
  textColor,
  bordered = false,
  style,
  ...props
}) => {
  const sizeStyles = getSizeStyles(size);

  // Generate initials from name
  const getInitials = () => {
    if (customInitials) return customInitials.toUpperCase();
    if (!name) return '?';

    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  // Generate consistent color from name
  const getBackgroundColor = () => {
    if (backgroundColor) return backgroundColor;
    if (!name) return COLORS.neutral[300];

    const colors = [
      COLORS.semantic.info,
      COLORS.semantic.success,
      COLORS.semantic.warning,
      COLORS.accent,
      COLORS.accentLight,
    ];

    const charCode = name.charCodeAt(0);
    return colors[charCode % colors.length];
  };

  const containerStyle = [
    styles.container,
    sizeStyles.container,
    bordered && styles.bordered,
    style,
  ];

  // Render image if source provided
  if (source) {
    return (
      <View style={containerStyle} {...props}>
        <Image
          source={typeof source === 'string' ? { uri: source } : source}
          style={sizeStyles.image}
          resizeMode="cover"
        />
      </View>
    );
  }

  // Render initials
  return (
    <View
      style={[containerStyle, { backgroundColor: getBackgroundColor() }]}
      {...props}
    >
      <Text
        color={textColor || COLORS.white}
        weight="semibold"
        style={sizeStyles.text}
      >
        {getInitials()}
      </Text>
    </View>
  );
};

const getSizeStyles = (size) => {
  const sizes = {
    xs: {
      container: {
        width: 24,
        height: 24,
        borderRadius: 12,
      },
      image: {
        width: 24,
        height: 24,
        borderRadius: 12,
      },
      text: {
        fontSize: 10,
      },
    },
    sm: {
      container: {
        width: 32,
        height: 32,
        borderRadius: 16,
      },
      image: {
        width: 32,
        height: 32,
        borderRadius: 16,
      },
      text: {
        fontSize: 12,
      },
    },
    md: {
      container: {
        width: 40,
        height: 40,
        borderRadius: 20,
      },
      image: {
        width: 40,
        height: 40,
        borderRadius: 20,
      },
      text: {
        fontSize: 14,
      },
    },
    lg: {
      container: {
        width: 56,
        height: 56,
        borderRadius: 28,
      },
      image: {
        width: 56,
        height: 56,
        borderRadius: 28,
      },
      text: {
        fontSize: 18,
      },
    },
    xl: {
      container: {
        width: 80,
        height: 80,
        borderRadius: 40,
      },
      image: {
        width: 80,
        height: 80,
        borderRadius: 40,
      },
      text: {
        fontSize: 24,
      },
    },
    '2xl': {
      container: {
        width: 100,
        height: 100,
        borderRadius: 50,
      },
      image: {
        width: 100,
        height: 100,
        borderRadius: 50,
      },
      text: {
        fontSize: 32,
      },
    },
  };

  return sizes[size] || sizes.md;
};

// Avatar group for stacked avatars
export const AvatarGroup = ({
  users = [],
  max = 4,
  size = 'sm',
  style,
}) => {
  const displayUsers = users.slice(0, max);
  const remainingCount = users.length - max;
  const sizeStyles = getSizeStyles(size);
  const overlapOffset = sizeStyles.container.width * 0.3;

  return (
    <View style={[styles.group, style]}>
      {displayUsers.map((user, index) => (
        <View
          key={user.id || index}
          style={[
            styles.groupItem,
            { marginLeft: index === 0 ? 0 : -overlapOffset },
            { zIndex: displayUsers.length - index },
          ]}
        >
          <Avatar
            source={user.image}
            name={user.name}
            size={size}
            bordered
          />
        </View>
      ))}
      {remainingCount > 0 && (
        <View
          style={[
            styles.groupItem,
            { marginLeft: -overlapOffset },
            { zIndex: 0 },
          ]}
        >
          <Avatar
            initials={`+${remainingCount}`}
            size={size}
            backgroundColor={COLORS.neutral[400]}
            bordered
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bordered: {
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupItem: {
    // Individual item in group
  },
});

export default Avatar;
